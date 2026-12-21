import { createFileRoute } from '@tanstack/react-router';
import { FormEditorPage } from '../../../../features/forms/FormEditorPage';
import { formQuery } from '../../../../features/forms/formData';

export const Route = createFileRoute('/_app/outreach/forms/$id')({
  // A form that isn't there says so in place, so the read is prefetched rather than failing the page.
  loader: ({ context, params }) => context.queryClient.prefetchQuery(formQuery(params.id)),
  component: FormEditorPage,
});
