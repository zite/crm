import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { computeSlots, mergeDays, slotOptionsFor, type BusyInterval } from '@project/shared/availability';
import { addDays, isValidTimezone, todayIn } from '@project/shared/dates';
import { parseInput } from '../server/input';
import { loadBusyByHost, loadPublicPage } from '../server/booking.server';

/**
 * The free slots on a meeting link, in the visitor's timezone.
 *
 * The page asks for one month at a time; the calendar dots and the list of
 * times under a day both come from this one answer, so they can never disagree.
 * A round-robin link offers a time when ANY of its hosts is free — the same
 * rule `bookMeeting` uses when it decides who actually takes it.
 *
 * The two helpers below are exported because `bookMeeting` and `manageBooking`
 * must read a page and a host's calendar exactly the way this does. One
 * implementation, three endpoints.
 */

const inputSchema = z.object({
  slug: z.string().trim().min(1).max(80),
  timezone: z.string().min(1).max(64),
  /** The first day of the month being shown, in the visitor's timezone. */
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  /** Rescheduling: the meeting being moved shouldn't block its own new time. */
  bookingToken: z.string().max(64).optional(),
});

export const getAvailability = publicFn({
  method: 'POST',
  description: 'Free slots on a public meeting link, in the visitor’s timezone',
})
  .validator(inputSchema)
  .handler(async ({ data: input }) => {
    const parsed = parseInput(inputSchema, input);
    const page = await loadPublicPage(parsed.slug);
    const visitorTimezone = isValidTimezone(parsed.timezone) ? parsed.timezone : page.timezone;

    const now = new Date();
    const today = todayIn(visitorTimezone, now);
    const horizon = addDays(today, page.windowDays);
    // Never generate more than the horizon, whatever month the page asks for.
    const from = parsed.from && parsed.from > today ? parsed.from : today;
    const to = parsed.to && parsed.to < horizon ? parsed.to : horizon;
    if (to < from) return { timezone: visitorTimezone, hostTimezone: page.timezone, durationMinutes: page.durationMinutes, windowDays: page.windowDays, lastBookableDay: horizon, days: [] };

    // Rescheduling frees the meeting being moved — but only ever that one, and
    // only when the token really belongs to this page.
    let ignoreId: string | null = null;
    if (parsed.bookingToken) {
      const { rows } = await zite.sql({ query: `SELECT id FROM "Activities" WHERE "publicToken" = $1 AND "bookingPageId" = $2 LIMIT 1`, params: [parsed.bookingToken, page.id] });
      ignoreId = rows[0] ? String(rows[0].id) : null;
    }

    // A day either side, because a meeting that starts before the window (plus
    // its buffer) can still block the first slot inside it.
    const busy = await loadBusyByHost(page.hostIds, `${addDays(from, -2)}T00:00:00.000Z`, `${addDays(to, 2)}T00:00:00.000Z`, ignoreId);
    const perHost = page.hostIds.map(hostId => computeSlots(slotOptionsFor(page, { visitorTimezone, busy: busy.get(hostId) ?? [], now, fromDay: from, toDay: to })));

    return {
      timezone: visitorTimezone,
      hostTimezone: page.timezone,
      durationMinutes: page.durationMinutes,
      windowDays: page.windowDays,
      lastBookableDay: horizon,
      days: mergeDays(perHost),
    };
  });
