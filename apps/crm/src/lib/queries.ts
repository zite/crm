import { queryOptions, useQuery, useQueryClient, type QueryClient, type UseQueryOptions } from '@tanstack/react-query';
import { getDeal, type GetDealOutputType } from '../functions/getDeal.functions';
import { getTimeline } from '../functions/getTimeline.functions';
import { listDeals, type ListDealsInputType, type ListDealsOutputType } from '../functions/listDeals.functions';
import { listDocuments } from '../functions/listDocuments.functions';
import { listNotifications } from '../functions/listNotifications.functions';
import { listTasks, type ListTasksInputType, type ListTasksOutputType } from '../functions/listTasks.functions';
import { search } from '../functions/search.functions';
import { todayString } from './format';

/**
 * Query keys. Each area owns a first segment; invalidate by prefix after a
 * write. Keep every input that changes the result inside the key — a key that
 * omits a filter will serve one surface's rows to another.
 *
 *   workspace · deals · deal · timeline · tasks · notifications · documents · search
 *   companies · contacts · leads · quotes · outreach · reports · settings (per area)
 */
export const qk = {
  deals: (input: ListDealsInputType) => ['deals', input] as const,
  deal: (id: string) => ['deal', id] as const,
  timeline: (type: string, id: string, extra?: Record<string, unknown>) => ['timeline', type, id, extra ?? {}] as const,
  tasks: (input: ListTasksInputType) => ['tasks', input] as const,
  notifications: (filter: string) => ['notifications', filter] as const,
  documents: (type: string, id: string) => ['documents', type, id] as const,
  search: (query: string, kinds?: string[]) => ['search', query, kinds ?? []] as const,
};

/** Invalidate whole areas: invalidate(qc, 'deals', 'deal'). */
export function invalidate(qc: QueryClient, ...roots: string[]) {
  for (const root of roots) void qc.invalidateQueries({ queryKey: [root] });
}

/*
 * Each read is a queryOptions factory, so a route's loader fetches exactly the
 * key its page then reads. The hooks wrap the same factories.
 */

export const dealsQuery = (input: ListDealsInputType) => {
  const withToday = { today: todayString(), ...input };
  return queryOptions({ queryKey: qk.deals(withToday), queryFn: () => listDeals({ data: withToday }) });
};

export function useDeals(input: ListDealsInputType, options?: Partial<UseQueryOptions<ListDealsOutputType>>) {
  return useQuery({ ...dealsQuery(input), ...options } as UseQueryOptions<ListDealsOutputType>);
}

export const dealQuery = (id: string) =>
  queryOptions({
    queryKey: qk.deal(id),
    queryFn: () => getDeal({ data: { id, today: todayString() } }),
    retry: (count, error) => count < 2 && !/not exist|NOT_FOUND/i.test(String((error as Error)?.message)),
  });

export function useDeal(id: string | null | undefined, options?: Partial<UseQueryOptions<GetDealOutputType>>) {
  return useQuery({ ...dealQuery(id ?? ''), enabled: Boolean(id), ...options } as UseQueryOptions<GetDealOutputType>);
}

type TimelineExtra = { kinds?: Array<'Note' | 'Call' | 'Email' | 'Meeting'>; history?: boolean; limit?: number };

export const timelineQuery = (type: 'company' | 'contact' | 'deal' | 'lead', id: string, extra?: TimelineExtra) =>
  queryOptions({ queryKey: qk.timeline(type, id, extra), queryFn: () => getTimeline({ data: { type, id, ...extra } }) });

export function useTimeline(type: 'company' | 'contact' | 'deal' | 'lead', id: string | null | undefined, extra?: TimelineExtra) {
  return useQuery({ ...timelineQuery(type, id ?? '', extra), enabled: Boolean(id) });
}

export const tasksQuery = (input: ListTasksInputType) => {
  const withToday = { today: todayString(), ...input };
  return queryOptions({ queryKey: qk.tasks(withToday), queryFn: () => listTasks({ data: withToday }) });
};

export function useTasks(input: ListTasksInputType, options?: Partial<UseQueryOptions<ListTasksOutputType>>) {
  return useQuery({ ...tasksQuery(input), ...options } as UseQueryOptions<ListTasksOutputType>);
}

export const notificationsQuery = (filter: 'all' | 'unread' = 'all') =>
  queryOptions({ queryKey: qk.notifications(filter), queryFn: () => listNotifications({ data: { filter } }), refetchInterval: 120_000 });

export function useNotifications(filter: 'all' | 'unread' = 'all') {
  return useQuery(notificationsQuery(filter));
}

export const documentsQuery = (type: 'company' | 'contact' | 'deal' | 'lead', id: string) =>
  queryOptions({ queryKey: qk.documents(type, id), queryFn: () => listDocuments({ data: { type, id } }) });

export function useDocuments(type: 'company' | 'contact' | 'deal' | 'lead', id: string | null | undefined) {
  return useQuery({ ...documentsQuery(type, id ?? ''), enabled: Boolean(id) });
}

export function useSearch(query: string, kinds?: Array<'company' | 'contact' | 'deal' | 'lead'>, enabled = true) {
  return useQuery({
    queryKey: qk.search(query, kinds),
    queryFn: () => search({ data: { query, kinds, limit: 8 } }),
    enabled: enabled && query.trim().length > 1,
    staleTime: 20_000,
  });
}

/** Everything a write to a deal can change. */
export function invalidateDeal(qc: QueryClient, dealId?: string) {
  invalidate(qc, 'deals', 'reports', 'home');
  if (dealId) void qc.invalidateQueries({ queryKey: qk.deal(dealId) });
  else invalidate(qc, 'deal');
  invalidate(qc, 'timeline');
}

export function useQueryClientSafe() {
  return useQueryClient();
}
