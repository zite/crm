// Sequence step kinds, free of database code so validators can use them.
export const STEP_KINDS = ['auto_email', 'manual_email', 'call', 'todo', 'linkedin'] as const;
export type StepKind = (typeof STEP_KINDS)[number];
