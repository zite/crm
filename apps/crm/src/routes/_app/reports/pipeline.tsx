import { createFileRoute } from '@tanstack/react-router';
import { PipelineReport } from '../../../features/reports/PipelineReport';
import { loadReport } from '../../../lib/reportLoaders';

export const Route = createFileRoute('/_app/reports/pipeline')({
  loader: ({ context }) => loadReport(context.queryClient, 'pipeline'),
  component: PipelineReport,
});
