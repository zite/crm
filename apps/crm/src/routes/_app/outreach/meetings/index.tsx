import { createFileRoute } from '@tanstack/react-router';
import { MeetingLinksPage } from '../../../../features/meetings/MeetingLinksPage';
import { bookingPagesQuery } from '../../../../features/meetings/queries';

export const Route = createFileRoute('/_app/outreach/meetings/')({
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(bookingPagesQuery()),
  component: MeetingLinksPage,
});
