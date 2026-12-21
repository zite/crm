import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { todayIn } from '@project/shared/dates';
import { parseInput } from '../server/input';
import { CONTACT_SORT_KEYS, contactFilterSchema, contactRowSchema, queryContacts } from '../server/contactQuery';

const inputSchema = z.object({
  filters: contactFilterSchema.default({}),
  sort: z.object({ key: z.enum(CONTACT_SORT_KEYS), dir: z.enum(['asc', 'desc']) }).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
  today: z.string().optional(),
});

export const listContacts = signedInFn({
  method: 'GET',
  description: 'List contacts with filters and sorting, including their company and open-deal counts',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filters, sort, limit = 1000, today: t } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    const today = t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : todayIn(settings.timezone);
    return queryContacts(filters, sort, limit, today);
  });

export type ListContactsInputType = NonNullable<Parameters<typeof listContacts>[0]>['data'];
export type ListContactsOutputType = Awaited<ReturnType<typeof listContacts>>;
