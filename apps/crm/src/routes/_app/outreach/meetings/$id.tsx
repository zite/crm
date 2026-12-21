import { createFileRoute } from '@tanstack/react-router';
import { MeetingLinkPage } from '../../../../features/meetings/MeetingLinkPage';
import { bookingPageQuery, bookingsQuery } from '../../../../features/meetings/queries';
import { searchOf } from '../../../../lib/search';

export const Route = createFileRoute('/_app/outreach/meetings/$id')({
  validateSearch: searchOf('tab'),
  loaderDeps: ({ search }) => ({ tab: search.tab }),
  // Each part keeps its own error state, so the reads are prefetched rather than failing the page.
  loader: ({ context, params, deps }) =>
    Promise.all([
      context.queryClient.prefetchQuery(bookingPageQuery(params.id)),
      deps.tab === 'bookings' ? context.queryClient.prefetchQuery(bookingsQuery({ pageId: params.id, when: 'upcoming' })) : undefined,
    ]),
  component: MeetingLinkPage,
});
