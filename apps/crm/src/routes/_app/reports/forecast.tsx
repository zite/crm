import { createFileRoute } from '@tanstack/react-router';
import { ForecastReport } from '../../../features/reports/ForecastReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/forecast')({
  loader: ({ context }) => loadReport(context.queryClient, 'forecast'),
  component: ForecastReport,
});
