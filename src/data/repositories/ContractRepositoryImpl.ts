/**
 * ContractRepositoryImpl.ts
 * Concrete implementation of IContractRepository.
 */

import type { IContractRepository }      from '@/domain/repositories/contract.repository';
import type { ContractDetail }           from '@/domain/entities/contract.entity';
import { getContractDetailService }      from '@/features/home/services/ContractService';
import { mapContractDetailDTO }          from '@/data/mappers/contract.mapper';

export class ContractRepositoryImpl implements IContractRepository {
  async getDetail(contractId: string, businessPartnerId: string): Promise<ContractDetail> {
    const response = await getContractDetailService(contractId, businessPartnerId);
    return mapContractDetailDTO(response.data);
  }
}
