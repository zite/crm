import { createFileRoute } from '@tanstack/react-router';
import { InboxPage } from '../../features/inbox/InboxPage';
import { notificationsQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/inbox')({
  // The list keeps its own error state, so a failed read shows there rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(notificationsQuery('all')),
  component: InboxPage,
});
