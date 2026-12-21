import { createFileRoute } from '@tanstack/react-router';
import { QUOTES_LIST, QuotesPage, quotesListInput } from '../../../features/quotes/QuotesPage';
import { quotesQuery } from '../../../features/quotes/queries';
import { searchOf } from '../../../lib/search';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/quotes/')({
  validateSearch: searchOf('view'),
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(quotesQuery(quotesListInput(readListState('quotes', QUOTES_LIST)))),
  component: QuotesPage,
});
