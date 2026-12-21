import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '../../../../features/contacts/ContactPage';
import { loadContactPage } from '../../../../lib/recordLoaders';

export const Route = createFileRoute('/_app/contacts/$id/$tab')({
  loader: ({ context, params }) => loadContactPage(context.queryClient, params.id, params.tab),
  component: ContactPage,
});
