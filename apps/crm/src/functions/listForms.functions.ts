import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { parseInput } from '../server/input';
import { formRowSchema, queryForms } from '../features/forms/formQuery';

const inputSchema = z.object({ includeArchived: z.boolean().optional() });

export const listForms = signedInFn({
  method: 'GET',
  description: 'List web forms with their live status, submission counts and conversion',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { includeArchived } = parseInput(inputSchema, input);
    await readActor(context);
    const [forms, settings] = await Promise.all([queryForms({ includeArchived }), readSettings()]);
    return { forms, pagesUrl: settings.pagesUrl };
  });

export type ListFormsOutputType = Awaited<ReturnType<typeof listForms>>;
