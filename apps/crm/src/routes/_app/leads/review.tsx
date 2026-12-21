import { createFileRoute } from '@tanstack/react-router';
import { REVIEW_DECK_INPUT, LeadReviewPage } from '../../../features/leads/LeadReviewPage';
import { leadQuery, leadsQuery } from '../../../features/leads/leadData';

export const Route = createFileRoute('/_app/leads/review')({
  // The deck keeps its own error state, so the reads are prefetched rather than failing the page.
  loader: async ({ context }) => {
    const deck = await context.queryClient.fetchQuery(leadsQuery(REVIEW_DECK_INPUT)).catch(() => null);
    // The first card and the one behind it, as the page warms them.
    await Promise.all((deck?.leads ?? []).slice(0, 2).map(lead => context.queryClient.prefetchQuery(leadQuery(lead.id, { matches: false }))));
  },
  component: LeadReviewPage,
});
