/**
 * contract.repository.ts
 * Repository interface for contract data operations.
 */

import type { ContractDetail } from '@/domain/entities/contract.entity';

export interface IContractRepository {
  /** Fetch full contract detail for a given contract and business partner. */
  getDetail(contractId: string, businessPartnerId: string): Promise<ContractDetail>;
}
