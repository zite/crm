import { createFileRoute } from '@tanstack/react-router';
import { OverviewReport } from '../../../features/reports/OverviewReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/')({
  loader: ({ context }) => loadReport(context.queryClient, 'overview'),
  component: OverviewReport,
});
