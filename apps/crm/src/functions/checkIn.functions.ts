import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { getActor } from '@project/shared/server/actor';
import { loadPipelines } from '@project/shared/server/deals';
import { isDemo } from '@project/shared/server/demoPreview';
import { getSettings, readSettings, updateSettings } from '@project/shared/server/settings';
import { ensureStartingPoint } from '@project/shared/server/starter';

/**
 * Called once the app shows, never from a loader: it records that you were
 * here (last seen, an invite accepted) and, on a fresh install, makes what the
 * first screen needs — the Settings row, your Members record (the first person
 * becomes Admin) and a starter pipeline with pick lists, so a new admin can
 * create a deal straight away. Pipelines are archived, never deleted, so that
 * only happens once. `changed` says the app should load its data again.
 */
export const checkIn = signedInFn({
  method: 'POST',
  description: 'Record the signed-in teammate’s visit and set up a fresh install',
})
  .validator(z.object({}).passthrough())
  .handler(async ({ context }) => {
    const before = await readSettings();
    const settingsMade = !isDemo(context) && before.id === '00000000-0000-0000-0000-000000000000';
    const actor = await getActor(context);
    const settings = await getSettings();
    const { pipelines } = await loadPipelines();
    let started = false;
    if (!pipelines.length && !isDemo(context)) {
      await ensureStartingPoint();
      started = true;
      // Round robin with nobody in the rotation is an error on Settings → Lead
      // routing, so the first admin starts as the whole rotation.
      if (actor.role === 'Admin' && !settings.leadRouting.memberIds.length) {
        await updateSettings(settings.id, { leadRouting: { ...settings.leadRouting, memberIds: [actor.id] } });
      }
    }
    return { changed: actor.created || settingsMade || started };
  });
