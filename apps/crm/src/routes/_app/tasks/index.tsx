import { createFileRoute } from '@tanstack/react-router';
import { TASKS_LIST, TasksPage, tabOf, tasksListInput } from '../../../features/tasks/TasksPage';
import { todayString } from '../../../lib/format';
import { tasksQuery } from '../../../lib/queries';
import { searchOf } from '../../../lib/search';
import { workspaceQuery } from '../../../lib/workspace';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/tasks/')({
  validateSearch: searchOf('tab', 'view'),
  loaderDeps: ({ search }) => ({ tab: search.tab }),
  // The ledger keeps its own error state, so the read is prefetched rather than failing the page.
  loader: async ({ context, deps }) => {
    const ws = await context.queryClient.ensureQueryData(workspaceQuery());
    await context.queryClient.prefetchQuery(tasksQuery(tasksListInput(readListState('tasks', TASKS_LIST), tabOf(deps.tab), ws.me.id, todayString())));
  },
  component: TasksPage,
});
