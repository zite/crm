import { createFileRoute } from '@tanstack/react-router';
import { contactsQuery } from '../../../features/companies/queries';
import { CONTACTS_LIST, ContactsPage, contactsListInput } from '../../../features/contacts/ContactsPage';
import { searchOf } from '../../../lib/search';
import { readListState } from '../../../records/useListState';

export const Route = createFileRoute('/_app/contacts/')({
  validateSearch: searchOf('view'),
  // The list keeps its own error state, so the read is prefetched rather than failing the page.
  loader: ({ context }) => context.queryClient.prefetchQuery(contactsQuery(contactsListInput(readListState('contacts', CONTACTS_LIST)))),
  component: ContactsPage,
});
