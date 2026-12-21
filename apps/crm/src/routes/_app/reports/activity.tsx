import { createFileRoute } from '@tanstack/react-router';
import { ActivityReport } from '../../../features/reports/ActivityReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/activity')({
  loader: ({ context }) => loadReport(context.queryClient, 'activity'),
  component: ActivityReport,
});
