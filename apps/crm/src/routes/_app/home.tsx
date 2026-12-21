import { createFileRoute } from '@tanstack/react-router';
import { HomeError, HomePage } from '../../features/home/HomePage';
import { homeQuery } from '../../features/home/homeData';
import { notificationsQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/home')({
  // The inbox card keeps its own error, so its read never fails the page.
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(homeQuery()), context.queryClient.prefetchQuery(notificationsQuery('all'))]),
  component: HomePage,
  errorComponent: HomeError,
});
