import { createFileRoute } from '@tanstack/react-router';
import { leadsQuery } from '../../../features/leads/leadData';
import { ALL_LEADS_INPUT, LEADS_LIST, LeadsPage, leadsListInput } from '../../../features/leads/LeadsPage';
import { searchOf } from '../../../lib/search';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/leads/')({
  validateSearch: searchOf('view', 'form'),
  // The list and the tiles keep their own error states, so the reads are prefetched rather than failing the page.
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.prefetchQuery(leadsQuery(leadsListInput(readListState('leads', LEADS_LIST)))),
      context.queryClient.prefetchQuery(leadsQuery(ALL_LEADS_INPUT)),
    ]),
  component: LeadsPage,
});
