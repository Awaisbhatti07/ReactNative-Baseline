import type { Quote, QuoteList } from '@/domain/entities/quote.entity';

export function mapQuote(dto: Quote): Quote {
  return dto;
}

export function mapQuoteList(dto: QuoteList): QuoteList {
  return dto;
}
