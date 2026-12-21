import { createFileRoute } from '@tanstack/react-router';
import QuotePage from '../../../pages/QuotePage';

export const Route = createFileRoute('/_app/q/$token')({
  component: QuotePage,
});
