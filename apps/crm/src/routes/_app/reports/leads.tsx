import { createFileRoute } from '@tanstack/react-router';
import { LeadsReport } from '../../../features/reports/LeadsReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/leads')({
  loader: ({ context }) => loadReport(context.queryClient, 'leads'),
  component: LeadsReport,
});
