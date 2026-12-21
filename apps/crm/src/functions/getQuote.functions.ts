import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor, memberById } from '@project/shared/server/actor';
import { readSettings, pagesLink } from '@project/shared/server/settings';
import { str } from '@project/shared/server/sql';
import { todayIn } from '@project/shared/dates';
import { id, parseInput, today as todayInput } from '../server/input';
import { loadQuote, quoteItemRowSchema, quoteRowSchema, toItemRow } from '../server/quotes';

const inputSchema = z.object({ id, today: todayInput });

/** One quote, with its lines, its terms and the link the buyer was given. */
export const getQuote = signedInFn({
  method: 'GET',
  description: 'Load one quote with its line items, terms and public link',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const data = parseInput(inputSchema, input);
    const [actor, settings] = await Promise.all([readActor(context), readSettings()]);
    const today = data.today ?? todayIn(settings.timezone);
    const { row, record, items } = await loadQuote(data.id, today);
    const [owner, company] = await Promise.all([
      memberById(row.ownerId),
      row.companyId ? zite.sql({ query: `SELECT id, "name", "logoUrl" FROM "Companies" WHERE id::text = $1`, params: [row.companyId] }) : Promise.resolve({ rows: [] as Record<string, unknown>[] }),
    ]);
    const c = company.rows[0];
    return {
      quote: {
        ...row,
        terms: str(record.terms) ?? '',
        buyerNote: str(record.buyerNote) ?? '',
        token: str(record.token) ?? '',
        acceptedTitle: str(record.acceptedTitle) || null,
        acceptedEmail: str(record.acceptedEmail) || null,
      },
      items: items.map(toItemRow),
      publicUrl: record.token ? pagesLink(settings, `/q/${record.token}`) : '',
      owner: owner ? { id: owner.id, name: owner.name, email: owner.email, title: owner.title } : null,
      company: c ? { id: String(c.id), name: str(c.name) ?? '', logoUrl: str(c.logoUrl) || null } : null,
      canEdit: row.storedStatus === 'Draft' && actor.role !== 'Viewer',
    };
  });

export type GetQuoteOutputType = Awaited<ReturnType<typeof getQuote>>;
