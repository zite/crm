import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { bool, num, str, Params } from '@project/shared/server/sql';
import { parseInput } from '../server/input';

const inputSchema = z.object({
  search: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  /** 'active' (default), 'archived' or 'all'. */
  state: z.enum(['active', 'archived', 'all']).optional(),
  limit: z.number().int().min(1).max(2000).optional(),
});

/** The price book, with how many deals each product is priced on. */
export const listProducts = signedInFn({
  method: 'GET',
  description: 'List price-book products with their usage',
})
  .validator(inputSchema)
  .handler(async ({ data: input, context }) => {
    const { search, category, state = 'active', limit = 500 } = parseInput(inputSchema, input);
    await readActor(context);

    const params = new Params();
    const where: string[] = [];
    if (state === 'active') where.push(`COALESCE(p."active", false) = true`);
    if (state === 'archived') where.push(`COALESCE(p."active", false) = false`);
    if (category) where.push(`p."category" = ${params.add(category)}`);
    if (search?.trim()) {
      const term = params.add(`%${search.trim().toLowerCase()}%`);
      where.push(`(LOWER(p."name") LIKE ${term} OR LOWER(p."sku") LIKE ${term} OR LOWER(p."category") LIKE ${term})`);
    }

    const [{ rows }, { rows: cats }] = await Promise.all([
      zite.sql({
        query: `SELECT p.id, p."name", p."sku", p."description", p."unitPrice", p."billing", p."category", p."active", p.created_at,
                  (SELECT COUNT(*) FROM "LineItems" li WHERE li."productId" = p.id::text) AS "usageTotal"
                FROM "Products" p
                ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
                ORDER BY LOWER(COALESCE(p."category", '')), LOWER(p."name")
                LIMIT ${Math.min(2000, limit)}`,
        params: params.values,
      }),
      zite.sql({ query: `SELECT DISTINCT "category" FROM "Products" WHERE COALESCE("category", '') <> '' ORDER BY "category"`, params: [] }),
    ]);

    return {
      products: rows.map(r => ({
        id: String(r.id),
        name: str(r.name) ?? '',
        sku: str(r.sku) ?? '',
        description: str(r.description) ?? '',
        unitPrice: num(r.unitPrice),
        billing: str(r.billing) || 'One-time',
        category: str(r.category) ?? '',
        active: bool(r.active),
        usageCount: num(r.usageTotal),
        createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : null,
      })),
      categories: cats.map(r => String(r.category)),
    };
  });

export type ListProductsInputType = NonNullable<Parameters<typeof listProducts>[0]>['data'];
export type ListProductsOutputType = Awaited<ReturnType<typeof listProducts>>;
