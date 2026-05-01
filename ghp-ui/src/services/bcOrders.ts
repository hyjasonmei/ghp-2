import { useQuery } from '@tanstack/react-query'
import { mockApi } from '@/mocks/api'

export const bcOrderKeys = {
  all: () => ['bcOrders'] as const,
}

export function useBcOrders(enabled = false) {
  return useQuery({
    queryKey: bcOrderKeys.all(),
    queryFn: () => mockApi.listBcOrders(),
    enabled,
    staleTime: 60_000,
  })
}
