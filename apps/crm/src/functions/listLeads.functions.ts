import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { parseInput } from '../server/input';
import { LEAD_SORT_KEYS, leadFilterSchema, leadRowSchema, queryLeads } from '../features/leads/leadQuery';

const inputSchema = z.object({
  filters: leadFilterSchema.default({}),
  sort: z.object({ key: z.enum(LEAD_SORT_KEYS), dir: z.enum(['asc', 'desc']) }).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
});

export const listLeads = signedInFn({
  method: 'GET',
  description: 'List leads with filters and sorting, including each lead’s next step and speed to first response',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { filters, sort, limit = 1000 } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    const responseHours = settings.preferences.leadResponseHours;
    const result = await queryLeads(filters, sort, limit, { responseHours });
    return { ...result, responseHours };
  });

export type ListLeadsInputType = NonNullable<Parameters<typeof listLeads>[0]>['data'];
export type ListLeadsOutputType = Awaited<ReturnType<typeof listLeads>>;
