import { queryOptions, useQuery, useQueryClient, type QueryClient, type UseQueryOptions } from '@tanstack/react-query';
import { getQuote, type GetQuoteOutputType } from '../../functions/getQuote.functions';
import { listLineItems, type ListLineItemsOutputType } from '../../functions/listLineItems.functions';
import { listProducts, type ListProductsInputType, type ListProductsOutputType } from '../../functions/listProducts.functions';
import { listQuotes, type ListQuotesInputType, type ListQuotesOutputType } from '../../functions/listQuotes.functions';
import { invalidate, invalidateDeal } from '../../lib/queries';
import { todayString } from '../../lib/format';

/**
 * Query keys for the quotes area. Four first segments are ours — `quotes`,
 * `quote`, `lineItems` and `products` — and every input that changes a result
 * is inside the key.
 */
export const quoteKeys = {
  quotes: (input: ListQuotesInputType) => ['quotes', input] as const,
  quote: (id: string) => ['quote', id] as const,
  lineItems: (dealId: string) => ['lineItems', dealId] as const,
  products: (input: ListProductsInputType) => ['products', input] as const,
};

export const quotesQuery = (input: ListQuotesInputType) => {
  const withToday = { today: todayString(), ...input };
  return queryOptions({ queryKey: quoteKeys.quotes(withToday), queryFn: () => listQuotes({ data: withToday }) });
};

export function useQuotes(input: ListQuotesInputType, options?: Partial<UseQueryOptions<ListQuotesOutputType>>) {
  return useQuery({ ...quotesQuery(input), ...options } as UseQueryOptions<ListQuotesOutputType>);
}

export const quoteQuery = (id: string) =>
  queryOptions({
    queryKey: quoteKeys.quote(id),
    queryFn: () => getQuote({ data: { id, today: todayString() } }),
    retry: (count, error) => count < 2 && !/doesn’t exist|NOT_FOUND/i.test(String((error as Error)?.message)),
  });

export function useQuote(id: string | null | undefined, options?: Partial<UseQueryOptions<GetQuoteOutputType>>) {
  return useQuery({ ...quoteQuery(id ?? ''), enabled: Boolean(id) && id !== 'new', ...options } as UseQueryOptions<GetQuoteOutputType>);
}

export const lineItemsQuery = (dealId: string) => queryOptions({ queryKey: quoteKeys.lineItems(dealId), queryFn: () => listLineItems({ data: { dealId } }) });

export function useLineItems(dealId: string | null | undefined, options?: Partial<UseQueryOptions<ListLineItemsOutputType>>) {
  return useQuery({ ...lineItemsQuery(dealId ?? ''), enabled: Boolean(dealId), ...options } as UseQueryOptions<ListLineItemsOutputType>);
}

export const productsQuery = (input: ListProductsInputType = {}) =>
  queryOptions({ queryKey: quoteKeys.products(input), queryFn: () => listProducts({ data: input }), staleTime: 60_000 });

export function useProducts(input: ListProductsInputType = {}, options?: Partial<UseQueryOptions<ListProductsOutputType>>) {
  return useQuery({ ...productsQuery(input), ...options } as UseQueryOptions<ListProductsOutputType>);
}

/** Everything a write to a quote can change: the ledger, the quote, and the deal it hangs off. */
export function invalidateQuotes(qc: QueryClient, opts: { quoteId?: string; dealId?: string | null } = {}) {
  invalidate(qc, 'quotes');
  if (opts.quoteId) void qc.invalidateQueries({ queryKey: quoteKeys.quote(opts.quoteId) });
  else invalidate(qc, 'quote');
  if (opts.dealId) {
    void qc.invalidateQueries({ queryKey: quoteKeys.lineItems(opts.dealId) });
    invalidateDeal(qc, opts.dealId);
  }
  invalidate(qc, 'notifications');
}

/** The price book changed: every picker and the ledger read from the same key. */
export function invalidateProducts(qc: QueryClient) {
  invalidate(qc, 'products');
}
