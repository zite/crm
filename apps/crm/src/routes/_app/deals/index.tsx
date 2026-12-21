import { createFileRoute } from '@tanstack/react-router';
import { DEALS_LIST, DealsPage, dealsListInput } from '../../../features/deals/DealsPage';
import { dealsQuery } from '../../../lib/queries';
import { searchOf } from '../../../lib/search';
import { defaultPipelineOf, workspaceQuery } from '../../../lib/workspace';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/deals/')({
  validateSearch: searchOf('view', 'filter'),
  // The board keeps its own error state, so the read is prefetched rather than failing the page.
  loader: async ({ context }) => {
    const ws = await context.queryClient.ensureQueryData(workspaceQuery());
    await context.queryClient.prefetchQuery(dealsQuery(dealsListInput(readListState('deals', DEALS_LIST), defaultPipelineOf(ws)?.id)));
  },
  component: DealsPage,
});
