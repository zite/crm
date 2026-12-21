import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { todayIn } from '@project/shared/dates';
import { parseInput } from '../server/input';
import { COMPANY_SORT_KEYS, companyFilterSchema, companyRowSchema, queryCompanies } from '../server/companyQuery';

const inputSchema = z.object({
  filters: companyFilterSchema.default({}),
  sort: z.object({ key: z.enum(COMPANY_SORT_KEYS), dir: z.enum(['asc', 'desc']) }).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
  today: z.string().optional(),
});

export const listCompanies = signedInFn({
  method: 'GET',
  description: 'List companies with filters and sorting, including contact, deal and pipeline counts',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filters, sort, limit = 1000, today: t } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    const today = t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : todayIn(settings.timezone);
    return queryCompanies(filters, sort, limit, today);
  });

export type ListCompaniesInputType = NonNullable<Parameters<typeof listCompanies>[0]>['data'];
export type ListCompaniesOutputType = Awaited<ReturnType<typeof listCompanies>>;
