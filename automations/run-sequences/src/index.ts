import { createAutomation } from 'zitejs/start';
import { runDueSteps } from '@project/shared/server/sequences';

/**
 * The sender. Every half hour it walks the enrollments whose next step is due,
 * sends what should be sent, creates the tasks a person has to do by hand, and
 * moves each enrollment on, respecting each sequence's send-window rules.
 */
export default createAutomation({
  description: 'Send the sequence steps that are due and create the ones a person has to do',
  on: { type: 'schedule', frequency: 'minutely', interval: 30, timezone: 'America/Los_Angeles' },
  run: async ({ step }) => {
    const result = await step.run('run-due-steps', () => runDueSteps({ now: new Date() }));
    return { ...result, ranAt: new Date().toISOString() };
  },
});
