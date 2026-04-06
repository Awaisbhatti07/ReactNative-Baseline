import type { Quote, QuoteList } from '../entities/quote.entity';

export interface IQuoteRepository {
  getAll(limit?: number, skip?: number): Promise<QuoteList>;
  getRandom(): Promise<Quote>;
}
