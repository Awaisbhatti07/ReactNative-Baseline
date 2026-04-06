/**
 * auth.dto.ts
 * Data Transfer Objects for the authentication API.
 *
 * These types mirror the raw server response shape exactly.
 * They are used by auth.service.ts (to type the API call) and
 * auth.mapper.ts (to transform into domain entities).
 *
 * If the server renames or restructures fields, update these DTOs
 * and the corresponding mapper — screens and hooks stay untouched.
 */

export interface LoginRequest {
  userName: string;
  password: string;
  userType: string;
  clientType: string;
  clientId: string;
  clientSecret: string;
  clientVersion: string;
  path: string;
}

export interface ContractDTO {
  BalanceAmount: number;
  ContractNumber: string;
  ContractSTS: string;
  ContractStartDate: string;
  DueAmount: number;
  DueDate: string;
  OverDueDays: number;
  ContractTrm: number;
  CBalanceTerm: number;
}

export interface LoginDataDTO {
  Contracts: ContractDTO[];
  companyId: number;
  BalanceAmount: number;
  BusinessPartnerId: string;
  CurrentDue: number;
  PaidAmount: number;
  TotalOutstanding: number;
  userName: string;
  languageCode: string;
  languageName: string | null;
  changePassword: boolean;
  profilePictureUrl: string;
  fireBaseSenderId: string;
}
