import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { todayIn } from '@project/shared/dates';
import { parseInput, today as todayInput } from '../server/input';
import { QUOTE_SORT_KEYS, queryQuotes, quoteFilterSchema, quoteRowSchema } from '../server/quotes';

const inputSchema = z.object({
  filters: quoteFilterSchema.default({}),
  sort: z.object({ key: z.enum(QUOTE_SORT_KEYS), dir: z.enum(['asc', 'desc']) }).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
  today: todayInput,
});

/** The quotes ledger: every quote with where it stands today. */
export const listQuotes = signedInFn({
  method: 'GET',
  description: 'List quotes with filters and sorting',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filters, sort, limit = 500, today: t } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    return queryQuotes(filters, sort, limit, t ?? todayIn(settings.timezone));
  });

export type ListQuotesInputType = NonNullable<Parameters<typeof listQuotes>[0]>['data'];
export type ListQuotesOutputType = Awaited<ReturnType<typeof listQuotes>>;
