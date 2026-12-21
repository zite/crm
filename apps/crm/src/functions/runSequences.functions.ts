import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { assertCan, getActor } from '@project/shared/server/actor';
import { runDueSteps } from '@project/shared/server/sequences';

export const runSequences = signedInFn({
  method: 'POST',
  description: 'Send the sequence steps that are due now and create the ones a person has to do',
})
  .validator(z.object({}))
  .handler(async ({ context }) => {
    const actor = await getActor(context);
    assertCan(actor, 'outreach.manage');
    const result = await runDueSteps({ now: new Date() });
    return { ...result, ranAt: new Date().toISOString() };
  });
