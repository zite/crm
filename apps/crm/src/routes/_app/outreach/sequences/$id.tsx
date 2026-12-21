import { createFileRoute } from '@tanstack/react-router';
import { SequencePage } from '../../../../features/outreach/SequencePage';
import { sequenceQuery } from '../../../../features/outreach/queries';

export const Route = createFileRoute('/_app/outreach/sequences/$id')({
  // A sequence that isn't there says so in place, so the read is prefetched rather than failing the page.
  loader: ({ context, params }) => context.queryClient.prefetchQuery(sequenceQuery(params.id)),
  component: SequencePage,
});
