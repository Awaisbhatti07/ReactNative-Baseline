/**
 * contract.mapper.ts
 * Maps the raw API DTOs → domain entities for contracts.
 */

import type { ContractDetailDataDTO, AssetDetailDTO } from '@/data/dtos/contract.dto';
import type { ContractDetail, Asset }                  from '@/domain/entities/contract.entity';

export function mapAssetDTO(dto: AssetDetailDTO): Asset {
  return {
    assetId:            dto.AssetId,
    description:        dto.assetDescription,
    make:               dto.AssetMakeDsc,
    model:              dto.AssetModelCde,
    year:               dto.AssetYear,
    price:              dto.AssetPrice,
    financeAmount:      dto.FinanceAmt,
    outstandingBalance: dto.OutStandingBalance,
    dueAmount:          dto.CDueAmt,
    dueDate:            dto.CDueDte,
    startDate:          dto.StartDate,
    endDate:            dto.EndDate,
    dealerName:         dto.DealerName,
    mediaUrl:           dto.MediaUrl,
    condition:          dto.AssetConditionDsc,
    registrationNbr:    dto.RegistrationNbr,
    vinNbr:             dto.VinNbr,
    color:              dto.ColorDsc,
    paymentFrequency:   dto.paymentFrequency,
  };
}

export function mapContractDetailDTO(dto: ContractDetailDataDTO): ContractDetail {
  return {
    contractId:       dto.ContractId,
    status:           dto.ContractSts,
    contractType:     dto.contractType,
    startDate:        dto.ContractStartDte,
    endDate:          dto.ContractEndDte,
    term:             dto.ContractTrm,
    balanceTerm:      dto.CBalanceTerm,
    financeAmount:    dto.FinanceAmt,
    balanceAmount:    dto.BalanceAmount,
    dueAmount:        dto.CDueAmt,
    dueDate:          dto.CDueDte,
    overdueDays:      dto.OverDueDays,
    overdueAmount:    dto.OverDueAmount,
    interestRate:     dto.InterestRte,
    amountPaid:       dto.AmountPaid,
    canPay:           dto.CanPay,
    paymentMessage:   dto.PaymentMessage,
    isPaymentBlocked: dto.IsPaymentBlock,
    assets:           dto.assetDetail.map(mapAssetDTO),
  };
}
