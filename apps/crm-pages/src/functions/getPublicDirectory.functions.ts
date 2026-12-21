import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { isDemo } from '@project/shared/server/demoPreview';
import { toBookingPage } from '@project/shared/availability';

/**
 * What the home page of the public pages lists: the live web forms and active
 * meeting links — both already public by design. Quotes are private to the
 * buyer they were sent to, so one is only offered as a sample in the
 * marketplace demo, never on a real install.
 */
export const getPublicDirectory = publicFn({
  method: 'POST',
  description: 'List the live forms and meeting links for the public home page',
})
  .validator(z.object({}))
  .handler(async ({ context }) => {
    const [forms, meetings] = await Promise.all([
      zite.sql({
        query: `SELECT "name", "slug" FROM "Forms" WHERE "status" = 'Live' AND COALESCE("archived", false) = false AND COALESCE("slug", '') <> '' ORDER BY "name" LIMIT 20`,
      }),
      zite.sql({
        query: `SELECT * FROM "BookingPages" WHERE COALESCE("active", false) = true AND COALESCE("slug", '') <> '' ORDER BY "name" LIMIT 20`,
      }),
    ]);

    let sampleQuote: { title: string; token: string } | null = null;
    if (isDemo(context)) {
      const { rows } = await zite.sql({
        query: `SELECT "title", "token" FROM "Quotes" WHERE COALESCE("token", '') <> '' ORDER BY CASE WHEN "status" IN ('Sent', 'Viewed') THEN 0 ELSE 1 END, "created_at" DESC LIMIT 1`,
      });
      if (rows[0]) sampleQuote = { title: String(rows[0].title ?? 'Sample quote'), token: String(rows[0].token) };
    }

    return {
      forms: forms.rows.map(r => ({ name: String(r.name ?? ''), slug: String(r.slug) })),
      meetings: meetings.rows.map(r => {
        const page = toBookingPage(r);
        return { name: page.name, slug: page.slug, durationMinutes: page.durationMinutes || null };
      }),
      sampleQuote,
    };
  });
