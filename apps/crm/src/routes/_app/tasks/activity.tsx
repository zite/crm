import { createFileRoute } from '@tanstack/react-router';
import { ActivityLogPage, activityLogInput, kindOf } from '../../../features/tasks/ActivityLogPage';
import { activitiesQuery } from '../../../features/tasks/meetingHelpers';
import { todayString } from '../../../lib/format';
import { searchOf } from '../../../lib/search';

export const Route = createFileRoute('/_app/tasks/activity')({
  validateSearch: searchOf('kind'),
  loaderDeps: ({ search }) => ({ kind: search.kind }),
  // The log keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context, deps }) => context.queryClient.prefetchQuery(activitiesQuery(activityLogInput({ kind: kindOf(deps.kind) }, todayString()))),
  component: ActivityLogPage,
});
