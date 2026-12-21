import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { isDemo } from '@project/shared/server/demoPreview';
import { getSettings, updateSettings } from '@project/shared/server/settings';
import { parseInput } from '../server/input';

/**
 * The organization as a buyer sees it: name, logo, brand colour. Public, so it
 * returns nothing but branding.
 *
 * It also records this app's own URL the first time someone opens it, so the
 * CRM's emails can link to forms, quotes and meeting pages without anyone
 * pasting a URL into settings. The URL comes from the server, never from the
 * visitor: emails carry quote and booking tokens to whatever it says.
 */
const inputSchema = z.object({});

export const getPublicOrg = publicFn({
  method: 'POST',
  description: 'Branding for the public pages, and remember this app’s URL',
})
  .validator(inputSchema)
  .handler(async ({ data: input }) => {
    parseInput(inputSchema, input);
    const settings = await getSettings();
    const pagesUrl = (process.env.ZITE_APP_URL ?? '').replace(/\/+$/, '');
    if (pagesUrl && !isDemo() && pagesUrl !== (settings.pagesUrl ?? '')) {
      await updateSettings(settings.id, { pagesUrl }).catch(() => undefined);
    }
    return {
      organizationName: settings.organizationName,
      logoUrl: settings.logoUrl,
      brandColor: settings.brandColor,
      timezone: settings.timezone,
      currency: settings.currency,
      mailingAddress: settings.mailingAddress,
    };
  });

export type GetPublicOrgOutputType = Awaited<ReturnType<typeof getPublicOrg>>;
