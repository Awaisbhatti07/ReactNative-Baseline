// ─────────────────────────────────────────────────────────────────────────────
// useContractDetail.ts
// React Query mutation hook for the Get LP Contract Detail API.
//
// Now uses the repository pattern — depends on IContractRepository interface
// via the singleton from data/index.ts.
//
// Usage:
//   const { fetchDetail, isPending, error, data } = useContractDetail({
//     onSuccess: (detail) => console.log(detail.contractId),
//     onError:   (error)  => console.error(error.message),
//   });
//   fetchDetail({ contractId: '000053', businessPartnerId: '3931003' });
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation } from '@tanstack/react-query';
import { contractRepository } from '@/data/index';
import type { NetworkError }   from '@/constants/errorCodes';
import type { ContractDetail } from '@/domain/entities/contract.entity';
import { isGloballyHandledError } from '@/constants/errorCodes';

export interface ContractDetailParams {
  contractId: string;
  businessPartnerId: string;
}

export interface UseContractDetailOptions {
  onSuccess?: (data: ContractDetail) => void;
  onError?: (error: NetworkError) => void;
}

export function useContractDetail(options?: UseContractDetailOptions) {
  const mutation = useMutation<ContractDetail, NetworkError, ContractDetailParams>({
    mutationFn: ({ contractId, businessPartnerId }) =>
      contractRepository.getDetail(contractId, businessPartnerId),

    onSuccess: (detail) => {
      options?.onSuccess?.(detail);
    },

    onError: (error) => {
      if (isGloballyHandledError(error)) return;
      options?.onError?.(error);
    },
  });

  return {
    fetchDetail:      mutation.mutate,
    fetchDetailAsync: mutation.mutateAsync,
    isPending:        mutation.isPending,
    error:            mutation.error,
    isSuccess:        mutation.isSuccess,
    data:             mutation.data ?? null,
    reset:            mutation.reset,
  };
}