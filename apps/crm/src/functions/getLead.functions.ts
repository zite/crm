import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { readSettings } from '@project/shared/server/settings';
import { matchCompanies, matchContact } from '@project/shared/server/leads';
import { scoreLead } from '@project/shared/leads';
import { num, str } from '@project/shared/server/sql';
import { parseInput } from '../server/input';
import { leadRowSchema, queryLeads } from '../features/leads/leadQuery';

const inputSchema = z.object({ id: z.string().min(1).max(64), matches: z.boolean().optional() });

/**
 * One lead, with everything the page and the review deck need: the record, why
 * it scores what it scores, what it became if it was converted, and — when the
 * convert dialog asks — the companies and contact it would link to.
 */
export const getLead = signedInFn({
  method: 'GET',
  description: 'Load one lead with its score reasons, converted records and possible company/contact matches',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { id, matches: wantMatches = false } = parseInput(inputSchema, input);
    const [, settings] = await Promise.all([readActor(context), readSettings()]);
    const { leads } = await queryLeads({ ids: [id] }, undefined, 1, { responseHours: settings.preferences.leadResponseHours });
    const lead = leads[0];
    if (!lead) throw new ZiteError('That lead doesn’t exist or was deleted', 'NOT_FOUND');

    const [contact, company, deal, counts, companyMatches, contactMatch] = await Promise.all([
      lead.convertedContactId ? zite.sql({ query: `SELECT id, "name", "email", "title" FROM "Contacts" WHERE id::text = $1`, params: [lead.convertedContactId] }) : Promise.resolve({ rows: [] as Record<string, unknown>[] }),
      lead.convertedCompanyId ? zite.sql({ query: `SELECT id, "name", "domain" FROM "Companies" WHERE id::text = $1`, params: [lead.convertedCompanyId] }) : Promise.resolve({ rows: [] as Record<string, unknown>[] }),
      lead.convertedDealId ? zite.sql({ query: `SELECT id, "name", "amount", "status" FROM "Deals" WHERE id::text = $1`, params: [lead.convertedDealId] }) : Promise.resolve({ rows: [] as Record<string, unknown>[] }),
      zite.sql({
        query: `SELECT
          (SELECT COUNT(*) FROM "Activities" WHERE "leadId" = $1) AS "activityTotal",
          (SELECT COUNT(*) FROM "Tasks" WHERE "leadId" = $1 AND "status" = 'Open') AS "taskTotal",
          (SELECT COUNT(*) FROM "Documents" WHERE "leadId" = $1) AS "documentTotal",
          (SELECT COUNT(*) FROM "Submissions" WHERE "leadId" = $1) AS "submissionTotal"`,
        params: [id],
      }),
      wantMatches && !lead.convertedAt ? matchCompanies(lead) : Promise.resolve([]),
      wantMatches && !lead.convertedAt ? matchContact(lead.email) : Promise.resolve(null),
    ]);

    const c = counts.rows[0] ?? {};
    const row = (rows: Record<string, unknown>[]) => rows[0];
    return {
      lead,
      scoreReasons: scoreLead(lead).reasons,
      converted: {
        contact: row(contact.rows) ? { id: String(contact.rows[0].id), name: str(contact.rows[0].name) ?? '', email: str(contact.rows[0].email) || null, title: str(contact.rows[0].title) || null } : null,
        company: row(company.rows) ? { id: String(company.rows[0].id), name: str(company.rows[0].name) ?? '', domain: str(company.rows[0].domain) || null } : null,
        deal: row(deal.rows) ? { id: String(deal.rows[0].id), name: str(deal.rows[0].name) ?? '', amount: deal.rows[0].amount == null ? null : num(deal.rows[0].amount), status: str(deal.rows[0].status) || 'Open' } : null,
      },
      matches: { companies: companyMatches, contact: contactMatch },
      counts: { activities: num(c.activityTotal), openTasks: num(c.taskTotal), documents: num(c.documentTotal), submissions: num(c.submissionTotal) },
    };
  });

export type GetLeadOutputType = Awaited<ReturnType<typeof getLead>>;
