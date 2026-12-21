import { createFileRoute } from '@tanstack/react-router';
import { COMPANIES_LIST, CompaniesPage, companiesListInput } from '../../../features/companies/CompaniesPage';
import { companiesQuery } from '../../../features/companies/queries';
import { searchOf } from '../../../lib/search';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/companies/')({
  validateSearch: searchOf('view'),
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(companiesQuery(companiesListInput(readListState('companies', COMPANIES_LIST)))),
  component: CompaniesPage,
});
