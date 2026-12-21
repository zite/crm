import { createFileRoute } from '@tanstack/react-router';
import { Notice } from '../../ui/kit';

export const Route = createFileRoute('/_app/$')({
  component: () => <Notice title="Nothing to see here">This page is opened from a link — check the one you were sent.</Notice>,
});
