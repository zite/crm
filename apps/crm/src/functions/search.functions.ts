import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { searchRecords } from '@project/shared/server/search';
import { parseInput } from '../server/input';

const inputSchema = z.object({
  query: z.string().max(120),
  kinds: z.array(z.enum(['company', 'contact', 'deal', 'lead'])).optional(),
  limit: z.number().int().min(1).max(25).optional(),
});

export const search = signedInFn({
  method: 'GET',
  description: 'Search companies, contacts, deals and leads by name, email or domain',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { query, kinds, limit } = parseInput(inputSchema, input);
    await readActor(context);
    return { hits: await searchRecords(query, kinds ?? ['company', 'contact', 'deal', 'lead'], limit ?? 8) };
  });
