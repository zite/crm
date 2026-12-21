import { createFileRoute } from '@tanstack/react-router';
import { SequencesPage } from '../../../../features/outreach/SequencesPage';
import { sequencesQuery } from '../../../../features/outreach/queries';

export const Route = createFileRoute('/_app/outreach/sequences/')({
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(sequencesQuery()),
  component: SequencesPage,
});
