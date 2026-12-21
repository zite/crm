import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { iso, str } from '@project/shared/server/sql';
import { id, parseInput } from '../server/input';
import { formRowSchema, queryForms } from '../features/forms/formQuery';

const inputSchema = z.object({ id });

export const getForm = signedInFn({
  method: 'GET',
  description: 'Load one web form with its fields, counters and the sequences it can enroll into',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { id: formId } = parseInput(inputSchema, input);
    await readActor(context);
    const [forms, settings, sequences, recent] = await Promise.all([
      queryForms({ id: formId, includeArchived: true }),
      readSettings(),
      zite.sql({ query: `SELECT id, "name", "status" FROM "Sequences" WHERE COALESCE("status", '') <> 'Archived' ORDER BY LOWER("name") LIMIT 100`, params: [] }),
      zite.sql({ query: `SELECT id, "name", "email", "outcome", "submittedAt" FROM "Submissions" WHERE "formId" = $1 ORDER BY "submittedAt" DESC LIMIT 5`, params: [formId] }),
    ]);
    const form = forms[0];
    if (!form) throw new ZiteError('That form doesn’t exist or was deleted', 'NOT_FOUND');
    return {
      form,
      pagesUrl: settings.pagesUrl,
      sequences: sequences.rows.map(r => ({ id: String(r.id), name: str(r.name) ?? '', status: str(r.status) || 'Active' })),
      recent: recent.rows.map(r => ({ id: String(r.id), name: str(r.name) || null, email: str(r.email) || null, outcome: str(r.outcome) || 'New Lead', submittedAt: iso(r.submittedAt) })),
    };
  });

export type GetFormOutputType = Awaited<ReturnType<typeof getForm>>;
