// ─────────────────────────────────────────────────────────────────────────────
// contract.service.ts
// Contract API service layer.
// ─────────────────────────────────────────────────────────────────────────────

import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';
import type { ApiResponse } from '@/network/types/network.types';
import type { ContractDetailDataDTO } from '@/data/dtos/contract.dto';

/**
 * Fetches full contract detail for a given contractId and BusinessPartnerId.
 */
export async function getContractDetailService(
  contractId: string,
  businessPartnerId: string,
): Promise<ApiResponse<ContractDetailDataDTO>> {
  return StoreManager.post<ContractDetailDataDTO>(
    Endpoints.Contract.getLPContractDetail,
    {
      contractId,
      BusinessPartnerId: businessPartnerId,
      path: 'api/Contract/getLPContractDetail',
    },
  );
}