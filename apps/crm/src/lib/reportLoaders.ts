import type { QueryClient } from '@tanstack/react-query';
import { readReportControls, reportQueryOf, requiredPipelineOf } from '../features/reports/controls';
import { activityReportQuery, forecastReportQuery, leadsReportQuery, pipelineReportQuery, teamReportQuery } from '../features/reports/queries';
import { workspaceQuery } from './workspace';

/**
 * Each report tab's read, for its route's loader, under the controls as last
 * left. Each report keeps its own error state under the control bar, so the
 * read is prefetched rather than failing the page. Nothing loads for a role
 * that can't see reports.
 */
type Tab = 'overview' | 'pipeline' | 'forecast' | 'activity' | 'leads' | 'team';

export async function loadReport(qc: QueryClient, tab: Tab) {
  const ws = await qc.ensureQueryData(workspaceQuery());
  if (!ws.capabilities.includes('reports.view')) return;
  const controls = readReportControls(ws);
  const query = reportQueryOf(controls, ws);
  if (tab === 'overview') return qc.prefetchQuery(pipelineReportQuery({ ...query, view: 'overview' }));
  if (tab === 'pipeline') return qc.prefetchQuery(pipelineReportQuery({ ...query, pipelineId: requiredPipelineOf(controls, ws), view: 'pipeline' }));
  if (tab === 'forecast') return qc.prefetchQuery(forecastReportQuery(query));
  if (tab === 'activity') return qc.prefetchQuery(activityReportQuery(query));
  if (tab === 'leads') return qc.prefetchQuery(leadsReportQuery(query));
  return qc.prefetchQuery(teamReportQuery({ ...query, metric: 'Revenue' }));
}
