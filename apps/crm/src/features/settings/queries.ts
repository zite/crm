import { queryOptions } from '@tanstack/react-query';
import { listAutomationRuns } from '../../functions/listAutomationRuns.functions';
import { listAutomations } from '../../functions/listAutomations.functions';
import { listImports } from '../../functions/listImports.functions';

/** Settings reads, shared by each section and the settings route's loader. */
export const automationsQuery = () => queryOptions({ queryKey: ['automations'], queryFn: () => listAutomations({ data: {} }) });
export const automationRunsQuery = () => queryOptions({ queryKey: ['automationRuns', 'all'], queryFn: () => listAutomationRuns({ data: { limit: 20 } }) });
export const importsQuery = () => queryOptions({ queryKey: ['imports'], queryFn: () => listImports({ data: {} }) });
