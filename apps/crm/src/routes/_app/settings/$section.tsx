import { createFileRoute } from '@tanstack/react-router';
import { productsQuery } from '../../../features/quotes/queries';
import { SettingsPage } from '../../../features/settings/SettingsPage';
import { automationRunsQuery, automationsQuery, importsQuery } from '../../../features/settings/queries';

export const Route = createFileRoute('/_app/settings/$section')({
  // Each section keeps its own error state, so its reads are prefetched rather than failing the page.
  loader: ({ context, params }) => {
    const qc = context.queryClient;
    if (params.section === 'automations') return Promise.all([qc.prefetchQuery(automationsQuery()), qc.prefetchQuery(automationRunsQuery())]);
    if (params.section === 'import') return qc.prefetchQuery(importsQuery());
    if (params.section === 'products') return qc.prefetchQuery(productsQuery({ state: 'active' }));
  },
  component: SettingsPage,
});
