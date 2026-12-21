import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { readSettings, pagesLink } from '@project/shared/server/settings';
import { num } from '@project/shared/server/sql';
import { toBookingPage } from '@project/shared/availability';
import { id, parseInput } from '../server/input';

/**
 * One meeting link, everything the editor needs: its settings, its availability
 * and the public URL to hand out. The URL is empty until CRM Pages has been
 * opened once — the editor says so rather than showing a broken link.
 */

const inputSchema = z.object({ id });

export const getBookingPage = signedInFn({
  method: 'GET',
  description: 'Load one meeting link with its availability, questions and public URL',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const parsed = parseInput(inputSchema, input);
    const now = new Date().toISOString();
    // The link, the settings and its booking counts, read together.
    const [actor, { rows }, settings, { rows: countRows }] = await Promise.all([
      readActor(context),
      zite.sql({ query: `SELECT * FROM "BookingPages" WHERE id::text = $1`, params: [parsed.id] }),
      readSettings(),
      zite.sql({
        query: `SELECT
            COUNT(*) FILTER (WHERE COALESCE("outcome", '') <> 'Canceled') AS "bookingTotal",
            COUNT(*) FILTER (WHERE COALESCE("outcome", '') <> 'Canceled' AND "occurredAt" >= $2) AS "upcomingTotal",
            COUNT(*) FILTER (WHERE "outcome" = 'Canceled') AS "canceledTotal"
          FROM "Activities" WHERE "bookingPageId" = $1`,
        params: [parsed.id, now],
      }),
    ]);
    if (!rows[0]) throw new ZiteError('That meeting link doesn’t exist or was deleted', 'NOT_FOUND');
    const page = toBookingPage(rows[0]);
    const counts = countRows[0] ?? {};
    // Managers own every shared asset; a rep owns the ones they made.
    const canEdit = actor.role === 'Admin' || actor.role === 'Manager' || (actor.role === 'Rep' && (!page.ownerId || page.ownerId === actor.id));
    return {
      page: { ...page, createdAt: rows[0].created_at ? new Date(String(rows[0].created_at)).toISOString() : null },
      url: pagesLink(settings, `/m/${page.slug}`),
      counts: { bookings: num(counts.bookingTotal), upcoming: num(counts.upcomingTotal), canceled: num(counts.canceledTotal) },
      canEdit,
    };
  });
