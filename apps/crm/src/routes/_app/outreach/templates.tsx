import { createFileRoute } from '@tanstack/react-router';
import { TEMPLATES_LIST, TemplatesPage } from '../../../features/outreach/TemplatesPage';
import { templatesQuery } from '../../../features/outreach/queries';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/outreach/templates')({
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(templatesQuery(Boolean(readListState('outreach.templates', TEMPLATES_LIST).filters.archived))),
  component: TemplatesPage,
});
