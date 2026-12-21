import { createFileRoute } from '@tanstack/react-router';
import { FormsPage } from '../../../../features/forms/FormsPage';
import { formsQuery } from '../../../../features/forms/formData';

export const Route = createFileRoute('/_app/outreach/forms/')({
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(formsQuery()),
  component: FormsPage,
});
