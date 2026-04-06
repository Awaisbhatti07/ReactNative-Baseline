import { useGet } from '@/network/hooks/useApi';
import type { QuoteList } from '@/domain/entities/quote.entity';
import { Endpoints } from '@/constants/endpoints';

export function useQuotes(limit = 20, skip = 0) {
  return useGet<QuoteList>({
    queryKey: ['quotes', limit, skip],
    endpoint: Endpoints.Quotes.getAll,
    options: {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    },
  });
}
