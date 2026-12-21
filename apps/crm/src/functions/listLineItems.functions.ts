import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { num, numOrNull, ref, str } from '@project/shared/server/sql';
import { billingLabel, lineTotal, quoteTotals } from '@project/shared/quotes';
import { includes, BILLING, type Billing } from '@project/shared/constants';
import { id, parseInput } from '../server/input';

const inputSchema = z.object({ dealId: id });

/** A deal's priced lines, in order, with each line's contract value worked out. */
export const listLineItems = signedInFn({
  method: 'GET',
  description: 'List the line items priced on a deal, with their totals',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { dealId } = parseInput(inputSchema, input);
    await readActor(context);
    const { rows } = await zite.sql({
      query: `SELECT li.id, li."name", li."description", li."productId", li."quantity", li."unitPrice", li."discount",
                li."billing", li."termMonths", li."position", p."name" AS "productName"
              FROM "LineItems" li
              LEFT JOIN "Products" p ON p.id::text = li."productId"
              WHERE li."dealId" = $1
              ORDER BY COALESCE(li."position", 0), li.created_at`,
      params: [dealId],
    });
    const items = rows.map(r => {
      const billing: Billing = includes(BILLING, str(r.billing)) ? (str(r.billing) as Billing) : 'One-time';
      const line = {
        name: str(r.name) ?? '',
        quantity: num(r.quantity, 1),
        unitPrice: num(r.unitPrice),
        discount: num(r.discount),
        billing,
        termMonths: numOrNull(r.termMonths),
      };
      return {
        id: String(r.id),
        ...line,
        description: str(r.description) || null,
        productId: ref(r.productId),
        productName: str(r.productName) || null,
        billingLabel: billingLabel(billing, line.termMonths),
        position: num(r.position),
        total: lineTotal(line),
      };
    });
    return { items, totals: quoteTotals(items, 0) };
  });

export type ListLineItemsOutputType = Awaited<ReturnType<typeof listLineItems>>;
