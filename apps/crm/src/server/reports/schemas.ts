// Report input/output shapes, kept apart from the database code so function files can use them in their validators.
import { z } from 'zod/v3';

const dayStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date');
const idStr = z.string().min(1).max(64);

export const reportScopeSchema = z.object({
  /** Month, Quarter or Year — quarters and years follow the fiscal year. */
  period: z.enum(['Month', 'Quarter', 'Year']).default('Quarter'),
  /** The first day of the period being looked at; defaults to the one containing today. */
  periodStart: dayStr.optional(),
  /** One pipeline, or every pipeline when absent. */
  pipelineId: idStr.optional(),
  teamId: idStr.optional(),
  /** Member ids; 'none' matches records nobody owns. */
  ownerIds: z.array(z.string().min(1).max(64)).max(60).optional(),
  today: dayStr.optional(),
});

export const reportScopeOutput = z.object({
  period: z.string(),
  periodStart: z.string(),
  periodEnd: z.string(),
  periodLabel: z.string(),
  today: z.string(),
  currency: z.string(),
});

export const QUOTA_METRIC = z.enum(['Revenue', 'Deals Won', 'Meetings', 'Calls']);

export const reportMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  teamId: z.string().nullable(),
  color: z.string().nullable(),
  avatarUrl: z.string().nullable(),
});
