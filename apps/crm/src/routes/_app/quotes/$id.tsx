import { createFileRoute } from '@tanstack/react-router';
import { QuoteEditorPage } from '../../../features/quotes/QuoteEditorPage';
import { loadQuotePage } from '../../../lib/recordLoaders';
import { searchOf } from '../../../lib/search';

export const Route = createFileRoute('/_app/quotes/$id')({
  validateSearch: searchOf('deal', 'company'),
  loader: ({ context, params }) => loadQuotePage(context.queryClient, params.id),
  component: QuoteEditorPage,
});
