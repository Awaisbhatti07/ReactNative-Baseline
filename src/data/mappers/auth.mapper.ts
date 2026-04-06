/**
 * auth.mapper.ts
 * Maps the raw API DTO (LoginData) → domain entity (User).
 *
 * This is the ONLY place that knows about the API response shape.
 * If the server renames a field, update the mapping here — all
 * screens and hooks continue working with the stable User type.
 */

import type { LoginDataDTO, ContractDTO } from '@/data/dtos/auth.dto';
import type { User, UserContract }        from '@/domain/entities/auth.entity';

export function mapContractDTO(dto: ContractDTO): UserContract {
  return {
    contractNumber: dto.ContractNumber,
    status:         dto.ContractSTS,
    startDate:      dto.ContractStartDate,
    dueDate:        dto.DueDate,
    balanceAmount:  dto.BalanceAmount,
    dueAmount:      dto.DueAmount,
    overdueDays:    dto.OverDueDays,
    term:           dto.ContractTrm,
    balanceTerm:    dto.CBalanceTerm,
  };
}

export function mapLoginDataToUser(dto: LoginDataDTO): User {
  return {
    userName:          dto.userName,
    businessPartnerId: dto.BusinessPartnerId,
    companyId:         dto.companyId,
    languageCode:      dto.languageCode,
    languageName:      dto.languageName,
    changePassword:    dto.changePassword,
    profilePictureUrl: dto.profilePictureUrl,
    fireBaseSenderId:  dto.fireBaseSenderId,
    balanceAmount:     dto.BalanceAmount,
    currentDue:        dto.CurrentDue,
    paidAmount:        dto.PaidAmount,
    totalOutstanding:  dto.TotalOutstanding,
    contracts:         dto.Contracts.map(mapContractDTO),
  };
}
