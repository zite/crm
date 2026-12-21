import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { iso, num, ref, str } from '@project/shared/server/sql';
import { parseInput } from '../server/input';

const inputSchema = z.object({ filter: z.enum(['all', 'unread']).optional(), limit: z.number().int().min(1).max(200).optional() });

export const listNotifications = signedInFn({
  method: 'GET',
  description: 'The signed-in teammate’s inbox',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filter = 'all', limit = 60 } = parseInput(inputSchema, input);
    const actor = await readActor(context);
    const [{ rows }, counts] = await Promise.all([
      zite.sql({
        query: `SELECT * FROM "Notifications" WHERE "recipientId" = $1 ${filter === 'unread' ? 'AND "readAt" IS NULL' : ''} ORDER BY COALESCE("occurredAt", created_at) DESC LIMIT ${limit}`,
        params: [actor.id],
      }),
      zite.sql({ query: `SELECT COUNT(*) AS "unreadTotal" FROM "Notifications" WHERE "recipientId" = $1 AND "readAt" IS NULL`, params: [actor.id] }),
    ]);
    return {
      notifications: rows.map(r => ({
        id: String(r.id),
        kind: str(r.kind) ?? 'system',
        title: str(r.title) ?? '',
        body: str(r.body) || null,
        link: str(r.link) || null,
        entityType: str(r.entityType) || null,
        entityId: ref(r.entityId),
        actorId: ref(r.actorId),
        readAt: iso(r.readAt),
        occurredAt: iso(r.occurredAt) ?? iso(r.created_at) ?? '',
      })),
      unread: num(counts.rows[0]?.unreadTotal),
    };
  });

export type ListNotificationsOutputType = Awaited<ReturnType<typeof listNotifications>>;
