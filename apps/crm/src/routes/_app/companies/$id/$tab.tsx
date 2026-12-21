import { createFileRoute } from '@tanstack/react-router';
import { CompanyPage } from '../../../../features/companies/CompanyPage';
import { loadCompanyPage } from '../../../../lib/recordLoaders';

export const Route = createFileRoute('/_app/companies/$id/$tab')({
  loader: ({ context, params }) => loadCompanyPage(context.queryClient, params.id, params.tab),
  component: CompanyPage,
});
