/**
 * contract.dto.ts
 * Data Transfer Objects for the contract detail API.
 *
 * These types mirror the raw server response shape exactly.
 * They are used by ContractService.ts (to type the API call) and
 * contract.mapper.ts (to transform into domain entities).
 */

export interface ContractDetailRequest {
  contractId: string;
  BusinessPartnerId: string;
  path: string;
}

export interface AssetDetailDTO {
  PassengerCapacityMsr: number;
  AssetConditionCde: string;
  AssetConditionDsc: string;
  AssetId: number;
  AssetMakeCde: string;
  AssetMakeDsc: string;
  AssetModelCde: string;
  AssetModelDsc: string;
  FinancialLeaseCde: string;
  FinancialLeaseDsc: string;
  ColorCde: string | null;
  ColorDsc: string | null;
  ContractId: string;
  RegistrationNbr: string | null;
  TransmissionTypeCde: string | null;
  TransmissionTypeDsc: string | null;
  VinNbr: string | null;
  paymentFrequencyCde: string;
  paymentFrequency: string;
  StartDate: string;
  EndDate: string;
  CDueDte: string;
  CDueAmt: number;
  DueAmt: number;
  OutStandingBalance: number;
  CashDepositAmt: number;
  ContractTrm: number;
  InterestRte: number;
  ResidualAmt: number;
  TotalAmount: number;
  FinanceAmt: number;
  CBalanceTerm: number;
  AmountPaid: number;
  OverDueDays: number;
  AssetYear: string;
  DealerCde: string;
  DealerName: string;
  AssetPrice: number;
  assetDescription: string;
  MediaUrl: string;
}

export interface ContractDetailDataDTO {
  assetDetail: AssetDetailDTO[];
  AmountPaid: number;
  CBalanceTerm: number;
  BalanceAmount: number;
  CDueAmt: number;
  CDueDte: string;
  CashDepositAmt: number;
  ContractEndDte: string;
  ContractId: string;
  ContractStartDte: string;
  ContractSts: string;
  ContractTrm: number;
  DUEAMT: number;
  FinanceAmt: number;
  activeInd: boolean;
  InterestRte: number;
  OSOVERDUEINT: number;
  ResidualAmt: number;
  SUNDARYCHARGES: number;
  applicationNumber: string | null;
  companyId: number;
  totalAmount: number;
  totalOutstanding: number;
  AcquisitionCost: number;
  FinancialLeaseCde: string;
  FinancialLeaseDsc: string;
  OverDueDays: number;
  PastDueDte: string;
  OverDueAmount: number;
  LastPaymentDate: string;
  portfolio: string;
  TaxAmount: number;
  OtherCharges: number;
  CanPay: boolean;
  PaymentMessage: string;
  PaidThroughDate: string;
  timesDelinquent: number;
  rollingHistorySum: number;
  companyType: string;
  contractType: string;
  externalCode: string | null;
  IsPaymentBlock: boolean;
}
