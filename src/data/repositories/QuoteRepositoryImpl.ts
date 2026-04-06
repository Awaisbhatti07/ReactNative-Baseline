import type { IQuoteRepository } from '@/domain/repositories/quote.repository';
import type { Quote, QuoteList } from '@/domain/entities/quote.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class QuoteRepositoryImpl implements IQuoteRepository {
  async getAll(limit = 20, skip = 0): Promise<QuoteList> {
    const response = await StoreManager.get<QuoteList>(Endpoints.Quotes.getAll, {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async getRandom(): Promise<Quote> {
    const response = await StoreManager.get<Quote>(Endpoints.Quotes.random);
    return response.data;
  }
}
