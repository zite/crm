import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { toFormRecord } from '@project/shared/server/leads';
import { FORM_FIELD_TYPES, HONEYPOT_FIELD } from '@project/shared/formFields';
import { str } from '@project/shared/server/sql';
import { parseInput } from '../server/input';

/**
 * A web form as a visitor sees it. Public, so it returns only what has to be
 * rendered — never the routing, the notify list or the counters.
 *
 * A form that is paused or gone is not an error: it answers with `state` and
 * the page shows a calm notice instead of a stack trace.
 */
const inputSchema = z.object({ slug: z.string().trim().min(1).max(80) });

const fieldSchema = z.object({
  id: z.string(),
  key: z.string(),
  type: z.enum(FORM_FIELD_TYPES),
  label: z.string(),
  required: z.boolean(),
  placeholder: z.string().nullable(),
  help: z.string().nullable(),
  options: z.array(z.string()),
});

export const getPublicForm = publicFn({
  method: 'POST',
  description: 'Load a public web form by its slug',
})
  .validator(inputSchema)
  .handler(async ({ data: input }) => {
    const { slug } = parseInput(inputSchema, input);
    const { rows } = await zite.sql({
      query: `SELECT * FROM "Forms" WHERE LOWER("slug") = $1 AND COALESCE("archived", false) = false LIMIT 1`,
      params: [slug.toLowerCase()],
    });
    const row = rows[0];
    if (!row) return { state: 'missing' as const, honeypotField: HONEYPOT_FIELD, form: null };
    const form = toFormRecord(row);
    if (form.status !== 'Live') return { state: 'paused' as const, honeypotField: HONEYPOT_FIELD, form: null };
    return {
      state: 'live' as const,
      honeypotField: HONEYPOT_FIELD,
      form: {
        id: form.id,
        name: form.name,
        slug: form.slug,
        intro: str(row.intro) || null,
        submitLabel: str(row.submitLabel) || 'Send',
        fields: form.fields,
      },
    };
  });

export type GetPublicFormOutputType = Awaited<ReturnType<typeof getPublicForm>>;
