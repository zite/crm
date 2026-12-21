import { queryOptions, useQuery, type QueryClient, type UseQueryOptions } from '@tanstack/react-query';
import { findDuplicates, type FindDuplicatesOutputType } from '../../functions/findDuplicates.functions';
import { getCompany, type GetCompanyOutputType } from '../../functions/getCompany.functions';
import { getContact, type GetContactOutputType } from '../../functions/getContact.functions';
import { listCompanies, type ListCompaniesInputType, type ListCompaniesOutputType } from '../../functions/listCompanies.functions';
import { listContacts, type ListContactsInputType, type ListContactsOutputType } from '../../functions/listContacts.functions';
import { invalidate } from '../../lib/queries';
import { todayString } from '../../lib/format';

/**
 * Query keys for the Companies & Contacts area. Each root is invalidated by
 * prefix after a write, and every input that changes the result is inside the
 * key — `lib/queries.ts` already invalidates `companies` and `contacts` after
 * an activity is logged, so last-activity columns stay honest.
 *
 *   companies · company · contacts · contact · duplicates
 */
export const ck = {
  companies: (input: ListCompaniesInputType) => ['companies', input] as const,
  company: (id: string) => ['company', id] as const,
  contacts: (input: ListContactsInputType) => ['contacts', input] as const,
  contact: (id: string) => ['contact', id] as const,
  duplicates: (type: string, id?: string | null) => ['duplicates', type, id ?? ''] as const,
};

const notMissing = (count: number, error: unknown) => count < 2 && !/doesn’t exist|NOT_FOUND/i.test(String((error as Error)?.message));

/* queryOptions factories, so a route's loader fetches exactly the key its page reads. */

export const companiesQuery = (input: ListCompaniesInputType) => {
  const withToday = { today: todayString(), ...input };
  return queryOptions({ queryKey: ck.companies(withToday), queryFn: () => listCompanies({ data: withToday }) });
};

export function useCompanies(input: ListCompaniesInputType, options?: Partial<UseQueryOptions<ListCompaniesOutputType>>) {
  return useQuery({ ...companiesQuery(input), ...options } as UseQueryOptions<ListCompaniesOutputType>);
}

export const companyQuery = (id: string) =>
  queryOptions({ queryKey: ck.company(id), queryFn: () => getCompany({ data: { id, today: todayString() } }), retry: notMissing });

export function useCompany(id: string | null | undefined, options?: Partial<UseQueryOptions<GetCompanyOutputType>>) {
  return useQuery({ ...companyQuery(id ?? ''), enabled: Boolean(id), ...options } as UseQueryOptions<GetCompanyOutputType>);
}

export const contactsQuery = (input: ListContactsInputType) => {
  const withToday = { today: todayString(), ...input };
  return queryOptions({ queryKey: ck.contacts(withToday), queryFn: () => listContacts({ data: withToday }) });
};

export function useContacts(input: ListContactsInputType, options?: Partial<UseQueryOptions<ListContactsOutputType>>) {
  return useQuery({ ...contactsQuery(input), ...options } as UseQueryOptions<ListContactsOutputType>);
}

export const contactQuery = (id: string) =>
  queryOptions({ queryKey: ck.contact(id), queryFn: () => getContact({ data: { id, today: todayString() } }), retry: notMissing });

export function useContact(id: string | null | undefined, options?: Partial<UseQueryOptions<GetContactOutputType>>) {
  return useQuery({ ...contactQuery(id ?? ''), enabled: Boolean(id), ...options } as UseQueryOptions<GetContactOutputType>);
}

export const duplicatesQuery = (type: 'company' | 'contact', id?: string | null) =>
  queryOptions({ queryKey: ck.duplicates(type, id), queryFn: () => findDuplicates({ data: { type, id: id ?? undefined } }), staleTime: 60_000 });

/** Duplicate groups; with an id, only the groups that record is in. */
export function useDuplicates(type: 'company' | 'contact', id?: string | null, enabled = true, options?: Partial<UseQueryOptions<FindDuplicatesOutputType>>) {
  return useQuery({ ...duplicatesQuery(type, id), enabled, ...options } as UseQueryOptions<FindDuplicatesOutputType>);
}

/** Everything a write to a company can change. */
export function invalidateCompany(qc: QueryClient, companyId?: string) {
  invalidate(qc, 'companies', 'contacts', 'deals', 'home', 'reports', 'timeline', 'duplicates', 'search');
  if (companyId) void qc.invalidateQueries({ queryKey: ck.company(companyId) });
  else invalidate(qc, 'company');
  invalidate(qc, 'contact');
}

/** Everything a write to a contact can change. */
export function invalidateContact(qc: QueryClient, contactId?: string) {
  invalidate(qc, 'contacts', 'companies', 'deals', 'deal', 'home', 'timeline', 'duplicates', 'search');
  if (contactId) void qc.invalidateQueries({ queryKey: ck.contact(contactId) });
  else invalidate(qc, 'contact');
  invalidate(qc, 'company');
}
