/**
 * contract.entity.ts
 * Domain entities for contract detail.
 *
 * Decoupled from the raw API DTO (ContractDetailData / AssetDetail).
 * Field names are normalised to camelCase and grouped logically.
 */

export interface Asset {
  assetId:          number;
  description:      string;
  make:             string;
  model:            string;
  year:             string;
  price:            number;
  financeAmount:    number;
  outstandingBalance: number;
  dueAmount:        number;
  dueDate:          string;
  startDate:        string;
  endDate:          string;
  dealerName:       string;
  mediaUrl:         string;
  condition:        string;
  registrationNbr:  string | null;
  vinNbr:           string | null;
  color:            string | null;
  paymentFrequency: string;
}

export interface ContractDetail {
  contractId:       string;
  status:           string;
  contractType:     string;
  startDate:        string;
  endDate:          string;
  term:             number;
  balanceTerm:      number;
  financeAmount:    number;
  balanceAmount:    number;
  dueAmount:        number;
  dueDate:          string;
  overdueDays:      number;
  overdueAmount:    number;
  interestRate:     number;
  amountPaid:       number;
  canPay:           boolean;
  paymentMessage:   string;
  isPaymentBlocked: boolean;
  assets:           Asset[];
}
