import type { QueryClient } from '@tanstack/react-query';
import { companyQuery, contactQuery, contactsQuery, duplicatesQuery } from '../features/companies/queries';
import { leadQuery } from '../features/leads/leadData';
import { lineItemsQuery, quoteQuery } from '../features/quotes/queries';
import { dealQuery, dealsQuery, documentsQuery, tasksQuery, timelineQuery } from './queries';

/**
 * What each record page reads as it appears, for its route's loader. Every key
 * here is the one the page's own components ask for, so the page shows with
 * its data. Each part of a record page keeps its own error state (a record
 * that isn't there says so in place), so the reads are prefetched together
 * and none of them fails the page.
 */

const relatedDeals = (filters: { companyId?: string; contactId?: string }) =>
  dealsQuery({ filters: { ...filters, status: ['Open', 'Won', 'Lost'] }, sort: { key: 'closeDate', dir: 'asc' }, limit: 200 });

export function loadDealPage(qc: QueryClient, id: string) {
  return Promise.all([
    qc.prefetchQuery(dealQuery(id)),
    qc.prefetchQuery(timelineQuery('deal', id)),
    qc.prefetchQuery(tasksQuery({ filters: { dealId: id, status: 'Open' } })),
    qc.prefetchQuery(lineItemsQuery(id)),
    qc.prefetchQuery(documentsQuery('deal', id)),
  ]);
}

export function loadLeadPage(qc: QueryClient, id: string) {
  return Promise.all([
    qc.prefetchQuery(leadQuery(id)),
    qc.prefetchQuery(timelineQuery('lead', id)),
    qc.prefetchQuery(tasksQuery({ filters: { leadId: id, status: 'Open' } })),
    qc.prefetchQuery(documentsQuery('lead', id)),
  ]);
}

export function loadCompanyPage(qc: QueryClient, id: string, tab: string | undefined) {
  const reads: Array<Promise<unknown>> = [qc.prefetchQuery(companyQuery(id)), qc.prefetchQuery(timelineQuery('company', id)), qc.prefetchQuery(duplicatesQuery('company', id))];
  if (!tab || tab === 'overview') reads.push(qc.prefetchQuery(tasksQuery({ filters: { companyId: id, status: 'Open' }, limit: 5 })), qc.prefetchQuery(timelineQuery('company', id, { limit: 12 })));
  else if (tab === 'contacts') reads.push(qc.prefetchQuery(contactsQuery({ filters: { companyId: id }, sort: { key: 'lastActivityAt', dir: 'desc' }, limit: 200 })));
  else if (tab === 'deals') reads.push(qc.prefetchQuery(relatedDeals({ companyId: id })));
  else if (tab === 'files') reads.push(qc.prefetchQuery(documentsQuery('company', id)));
  return Promise.all(reads);
}

export function loadContactPage(qc: QueryClient, id: string, tab: string | undefined) {
  const reads: Array<Promise<unknown>> = [qc.prefetchQuery(contactQuery(id)), qc.prefetchQuery(timelineQuery('contact', id)), qc.prefetchQuery(duplicatesQuery('contact', id))];
  if (!tab || tab === 'overview') reads.push(qc.prefetchQuery(tasksQuery({ filters: { contactId: id, status: 'Open' }, limit: 5 })), qc.prefetchQuery(timelineQuery('contact', id, { limit: 12 })));
  else if (tab === 'deals') reads.push(qc.prefetchQuery(relatedDeals({ contactId: id })));
  else if (tab === 'files') reads.push(qc.prefetchQuery(documentsQuery('contact', id)));
  return Promise.all(reads);
}

export function loadQuotePage(qc: QueryClient, id: string) {
  return id === 'new' ? Promise.resolve() : qc.prefetchQuery(quoteQuery(id));
}
