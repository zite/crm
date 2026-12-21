import { createFileRoute } from '@tanstack/react-router';
import { CompanyPage } from '../../../../features/companies/CompanyPage';
import { loadCompanyPage } from '../../../../lib/recordLoaders';

export const Route = createFileRoute('/_app/companies/$id/')({
  loader: ({ context, params }) => loadCompanyPage(context.queryClient, params.id, undefined),
  component: CompanyPage,
});
