import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listQuotas, type ListQuotasInputType } from '../../functions/listQuotas.functions';
import { reportActivity, type ReportActivityInputType } from '../../functions/reportActivity.functions';
import { reportForecast, type ReportForecastInputType } from '../../functions/reportForecast.functions';
import { reportLeads, type ReportLeadsInputType } from '../../functions/reportLeads.functions';
import { reportPipeline, type ReportPipelineInputType } from '../../functions/reportPipeline.functions';
import { reportTeam, type ReportTeamInputType } from '../../functions/reportTeam.functions';
import { saveQuota, type SaveQuotaInputType } from '../../functions/saveQuota.functions';
import { errorMessage } from '../../lib/errors';

/**
 * Report queries. Everything lives under the `reports` key, so a write
 * anywhere in the app that touches a deal, an activity or a quota can throw
 * the whole area away with one prefix invalidation.
 *
 * Every input that changes a figure is in the key — a report keyed without its
 * period would happily show last quarter's number under this quarter's label.
 */
export const reportKeys = {
  pipeline: (input: ReportPipelineInputType) => ['reports', 'pipeline', input] as const,
  forecast: (input: ReportForecastInputType) => ['reports', 'forecast', input] as const,
  activity: (input: ReportActivityInputType) => ['reports', 'activity', input] as const,
  leads: (input: ReportLeadsInputType) => ['reports', 'leads', input] as const,
  team: (input: ReportTeamInputType) => ['reports', 'team', input] as const,
  quotas: (input: ListQuotasInputType) => ['reports', 'quotas', input] as const,
};

// Keeping the last answer on screen while the next one loads stops the page
// jumping every time someone steps a quarter back.
const shared = { staleTime: 30_000, placeholderData: keepPreviousData };

export const pipelineReportQuery = (input: ReportPipelineInputType) => queryOptions({ queryKey: reportKeys.pipeline(input), queryFn: () => reportPipeline({ data: input }), staleTime: 30_000 });

export function usePipelineReport(input: ReportPipelineInputType) {
  return useQuery({ ...pipelineReportQuery(input), placeholderData: keepPreviousData });
}

export const forecastReportQuery = (input: ReportForecastInputType) => queryOptions({ queryKey: reportKeys.forecast(input), queryFn: () => reportForecast({ data: input }), staleTime: 30_000 });

export function useForecastReport(input: ReportForecastInputType) {
  return useQuery({ ...forecastReportQuery(input), placeholderData: keepPreviousData });
}

export const activityReportQuery = (input: ReportActivityInputType) => queryOptions({ queryKey: reportKeys.activity(input), queryFn: () => reportActivity({ data: input }), staleTime: 30_000 });

export function useActivityReport(input: ReportActivityInputType) {
  return useQuery({ ...activityReportQuery(input), placeholderData: keepPreviousData });
}

export const leadsReportQuery = (input: ReportLeadsInputType) => queryOptions({ queryKey: reportKeys.leads(input), queryFn: () => reportLeads({ data: input }), staleTime: 30_000 });

export function useLeadsReport(input: ReportLeadsInputType) {
  return useQuery({ ...leadsReportQuery(input), placeholderData: keepPreviousData });
}

export const teamReportQuery = (input: ReportTeamInputType) => queryOptions({ queryKey: reportKeys.team(input), queryFn: () => reportTeam({ data: input }), staleTime: 30_000 });

export function useTeamReport(input: ReportTeamInputType) {
  return useQuery({ ...teamReportQuery(input), placeholderData: keepPreviousData });
}

export function useQuotas(input: ListQuotasInputType, enabled = true) {
  return useQuery({ queryKey: reportKeys.quotas(input), queryFn: () => listQuotas({ data: input ?? {} }), enabled, ...shared });
}

/** Saving a quota changes attainment everywhere, so the whole area is invalidated. */
export function useSaveQuota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveQuotaInputType) => saveQuota({ data: input ?? {} }),
    onSuccess: result => {
      const parts = [result.saved ? `${result.saved === 1 ? 'Quota' : `${result.saved} quotas`} saved` : '', result.cleared ? `${result.cleared} cleared` : ''].filter(Boolean);
      toast.success(parts.join(' · ') || 'Nothing to save');
      void qc.invalidateQueries({ queryKey: ['reports'] });
      void qc.invalidateQueries({ queryKey: ['home'] });
    },
    onError: error => toast.error(errorMessage(error, 'Couldn’t save that quota')),
  });
}
