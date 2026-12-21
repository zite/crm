import { createFileRoute } from '@tanstack/react-router';
import { TeamReport } from '../../../features/reports/TeamReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/team')({
  loader: ({ context }) => loadReport(context.queryClient, 'team'),
  component: TeamReport,
});
