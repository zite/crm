import { createFileRoute } from '@tanstack/react-router';
import MeetingPage from '../../../pages/MeetingPage';

export const Route = createFileRoute('/_app/m/$slug')({
  component: MeetingPage,
});
