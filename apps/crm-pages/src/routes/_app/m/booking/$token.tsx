import { createFileRoute } from '@tanstack/react-router';
import BookingPage from '../../../../pages/BookingPage';

export const Route = createFileRoute('/_app/m/booking/$token')({
  component: BookingPage,
});
