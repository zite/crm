import { createFileRoute } from '@tanstack/react-router';
import { DealPage } from '../../../features/deals/DealPage';
import { loadDealPage } from '../../../lib/recordLoaders';

export const Route = createFileRoute('/_app/deals/$id')({
  loader: ({ context, params }) => loadDealPage(context.queryClient, params.id),
  component: DealPage,
});
