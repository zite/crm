import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';
import { toBookingPage, type BookingPageRecord, type BusyInterval } from '@project/shared/availability';

/** A page by slug, refusing a paused or missing one the same way. */
export async function loadPublicPage(slug: string): Promise<BookingPageRecord> {
  const { rows } = await zite.sql({ query: `SELECT * FROM "BookingPages" WHERE LOWER("slug") = $1 LIMIT 1`, params: [slug.toLowerCase()] });
  if (!rows[0]) throw new ZiteError('This meeting link doesn’t exist any more. Check the link you were sent.', 'NOT_FOUND');
  const page = toBookingPage(rows[0]);
  if (!page.active || !page.hostIds.length) throw new ZiteError('This meeting link isn’t taking bookings at the moment.', 'NOT_FOUND');
  return page;
}

/**
 * What each host already has in the window. A meeting that was canceled frees
 * its time again; `ignoreActivityId` lets a reschedule ignore the very meeting
 * it is moving, so a buyer can shift by 30 minutes.
 */
export async function loadBusyByHost(hostIds: string[], fromIso: string, toIso: string, ignoreActivityId?: string | null): Promise<Map<string, BusyInterval[]>> {
  const busy = new Map<string, BusyInterval[]>(hostIds.map(id => [id, [] as BusyInterval[]]));
  if (!hostIds.length) return busy;
  const params: unknown[] = [...hostIds, fromIso, toIso];
  const hostPlaceholders = hostIds.map((_, i) => `$${i + 1}`).join(', ');
  const fromParam = `$${hostIds.length + 1}`;
  const toParam = `$${hostIds.length + 2}`;
  let ignoreClause = '';
  if (ignoreActivityId) {
    params.push(ignoreActivityId);
    ignoreClause = ` AND id::text <> $${params.length}`;
  }
  const { rows } = await zite.sql({
    query: `SELECT "ownerId", "occurredAt", "endsAt", "durationMinutes" FROM "Activities"
      WHERE "kind" = 'Meeting' AND "ownerId" IN (${hostPlaceholders})
        AND COALESCE("outcome", '') <> 'Canceled'
        AND "occurredAt" >= ${fromParam} AND "occurredAt" <= ${toParam}${ignoreClause}`,
    params,
  });
  for (const row of rows) {
    const ownerId = String(row.ownerId ?? '');
    const list = busy.get(ownerId);
    if (!list || !row.occurredAt) continue;
    const start = new Date(String(row.occurredAt));
    if (Number.isNaN(start.getTime())) continue;
    const minutes = Number(row.durationMinutes);
    const end = row.endsAt ? new Date(String(row.endsAt)) : new Date(start.getTime() + (Number.isFinite(minutes) && minutes > 0 ? minutes : 30) * 60_000);
    list.push({ start: start.toISOString(), end: (Number.isNaN(end.getTime()) || end <= start ? new Date(start.getTime() + 30 * 60_000) : end).toISOString() });
  }
  return busy;
}
