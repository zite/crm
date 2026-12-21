import { createFileRoute } from '@tanstack/react-router';
import { MeetingsPage } from '../../../features/tasks/MeetingsPage';
import { activitiesQuery, meetingsInput } from '../../../features/tasks/meetingHelpers';
import { todayString } from '../../../lib/format';
import { searchOf } from '../../../lib/search';
import { workspaceQuery } from '../../../lib/workspace';

export const Route = createFileRoute('/_app/tasks/meetings')({
  validateSearch: searchOf('when', 'who'),
  loaderDeps: ({ search }) => ({ when: search.when, who: search.who }),
  // The agenda keeps its own error state, so the read is prefetched rather than failing the page.
  loader: async ({ context, deps }) => {
    const ws = await context.queryClient.ensureQueryData(workspaceQuery());
    await context.queryClient.prefetchQuery(activitiesQuery(meetingsInput(deps, ws.me.id, todayString())));
  },
  component: MeetingsPage,
});
