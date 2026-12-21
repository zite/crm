import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { todayIn } from '@project/shared/dates';
import { parseInput } from '../server/input';
import { dealFilterSchema, dealRowSchema } from '../server/schemas';
import { DEAL_SORT_KEYS, queryDeals } from '../server/dealQuery';

const inputSchema = z.object({
  filters: dealFilterSchema.default({}),
  sort: z.object({ key: z.enum(DEAL_SORT_KEYS), dir: z.enum(['asc', 'desc']) }).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
  today: z.string().optional(),
});

export const listDeals = signedInFn({
  method: 'GET',
  description: 'List deals with filters and sorting, including each deal’s next step',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filters, sort, limit = 1000, today: t } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    const today = t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : todayIn(settings.timezone);
    return queryDeals(filters, sort, limit, today);
  });

export type ListDealsInputType = NonNullable<Parameters<typeof listDeals>[0]>['data'];
export type ListDealsOutputType = Awaited<ReturnType<typeof listDeals>>;
