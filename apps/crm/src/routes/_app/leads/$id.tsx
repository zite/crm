import { createFileRoute } from '@tanstack/react-router';
import { LeadPage } from '../../../features/leads/LeadPage';
import { loadLeadPage } from '../../../lib/recordLoaders';

export const Route = createFileRoute('/_app/leads/$id')({
  loader: ({ context, params }) => loadLeadPage(context.queryClient, params.id),
  component: LeadPage,
});
