import { createFileRoute } from '@tanstack/react-router';
import FormPage from '../../../pages/FormPage';
import { searchOf } from '../../../lib/search';

export const Route = createFileRoute('/_app/f/$slug')({
  validateSearch: searchOf('embed', 'utm_source', 'utm_medium', 'utm_campaign'),
  component: FormPage,
});
