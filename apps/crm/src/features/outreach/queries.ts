import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { deleteSequence as deleteSequenceApi } from '../../functions/deleteSequence.functions';
import { deleteTemplate as deleteTemplateApi } from '../../functions/deleteTemplate.functions';
import { enrollInSequence as enrollInSequenceApi } from '../../functions/enrollInSequence.functions';
import { getSequence } from '../../functions/getSequence.functions';
import { listEnrollments, type ListEnrollmentsInputType } from '../../functions/listEnrollments.functions';
import { listSequences } from '../../functions/listSequences.functions';
import { listTemplates } from '../../functions/listTemplates.functions';
import { saveSequence as saveSequenceApi } from '../../functions/saveSequence.functions';
import { saveTemplate as saveTemplateApi } from '../../functions/saveTemplate.functions';
import { updateEnrollments as updateEnrollmentsApi } from '../../functions/updateEnrollments.functions';
import { errorMessage } from '../../lib/errors';
import { invalidate } from '../../lib/queries';

/**
 * Outreach owns the 'outreach' query root. Everything that changes a template,
 * a sequence or an enrollment invalidates the whole root — these lists are
 * small and the counts on one screen depend on writes made from another.
 */
export const outreachKeys = {
  templates: (includeArchived: boolean) => ['outreach', 'templates', includeArchived] as const,
  sequences: () => ['outreach', 'sequences'] as const,
  sequence: (id: string) => ['outreach', 'sequence', id] as const,
  enrollments: (input: ListEnrollmentsInputType) => ['outreach', 'enrollments', input] as const,
};

/** Everything a write to outreach can change, including the tasks and timelines a run creates. */
export function invalidateOutreach(qc: QueryClient) {
  invalidate(qc, 'outreach', 'tasks', 'timeline', 'home', 'contacts');
}

export const templatesQuery = (includeArchived = false) =>
  queryOptions({ queryKey: outreachKeys.templates(includeArchived), queryFn: () => listTemplates({ data: { includeArchived } }), staleTime: 30_000 });

export function useTemplates(includeArchived = false) {
  return useQuery(templatesQuery(includeArchived));
}

export const sequencesQuery = () => queryOptions({ queryKey: outreachKeys.sequences(), queryFn: () => listSequences({ data: { includeArchived: true } }) });

export function useSequences() {
  return useQuery(sequencesQuery());
}

export const sequenceQuery = (id: string) =>
  queryOptions({
    queryKey: outreachKeys.sequence(id),
    queryFn: () => getSequence({ data: { id } }),
    retry: (count, error) => count < 2 && !/not exist|NOT_FOUND/i.test(String((error as Error)?.message)),
  });

export function useSequence(id: string | null | undefined) {
  return useQuery({ ...sequenceQuery(id ?? ''), enabled: Boolean(id) });
}

export function useEnrollments(input: ListEnrollmentsInputType, enabled = true) {
  return useQuery({ queryKey: outreachKeys.enrollments(input), queryFn: () => listEnrollments({ data: input ?? {} }), enabled });
}

export function useTemplateActions() {
  const qc = useQueryClient();
  const after = () => invalidateOutreach(qc);

  const save = useMutation({
    mutationFn: (vars: NonNullable<Parameters<typeof saveTemplateApi>[0]>['data']) => saveTemplateApi({ data: vars ?? {} }),
    onError: error => toast.error(errorMessage(error, 'Couldn’t save that template')),
    onSettled: after,
  });

  const remove = useMutation({
    mutationFn: (ids: string[]) => deleteTemplateApi({ data: { ids } }),
    onSuccess: result => toast.success(result.deleted === 1 ? 'Template deleted' : `${result.deleted} templates deleted`),
    onError: error => toast.error(errorMessage(error, 'Couldn’t delete that template')),
    onSettled: after,
  });

  return { save, remove };
}

export function useSequenceActions() {
  const qc = useQueryClient();
  const after = () => invalidateOutreach(qc);

  const save = useMutation({
    mutationFn: (vars: NonNullable<Parameters<typeof saveSequenceApi>[0]>['data']) => saveSequenceApi({ data: vars ?? {} }),
    onError: error => toast.error(errorMessage(error, 'Couldn’t save that sequence')),
    onSettled: after,
  });

  const remove = useMutation({
    mutationFn: (ids: string[]) => deleteSequenceApi({ data: { ids } }),
    onError: error => toast.error(errorMessage(error, 'Couldn’t delete that sequence')),
    onSettled: after,
  });

  const enroll = useMutation({
    mutationFn: (vars: NonNullable<Parameters<typeof enrollInSequenceApi>[0]>['data']) => enrollInSequenceApi({ data: vars ?? {} }),
    onError: error => toast.error(errorMessage(error, 'Couldn’t enroll those contacts')),
    onSettled: after,
  });

  const updateEnrollments = useMutation({
    mutationFn: (vars: { ids: string[]; action: 'pause' | 'resume' | 'stop' }) => updateEnrollmentsApi({ data: vars ?? {} }),
    onError: error => toast.error(errorMessage(error, 'Couldn’t change those enrollments')),
    onSettled: after,
  });

  return { save, remove, enroll, updateEnrollments };
}
