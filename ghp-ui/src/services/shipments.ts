import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mockApi } from '@/mocks/api'
import { db } from '@/mocks/db'
import type { ShipmentDto } from './types'

export const shipmentKeys = {
  all: (supplierId: number) => ['shipments', supplierId] as const,
  one: (id: number | string) => ['shipment', String(id)] as const,
}

function currentSupplierId(): number {
  return db.users.find((u) => u.id === db.currentUserId)?.supplierId ?? 1
}

export function useShipments() {
  const supplierId = currentSupplierId()
  return useQuery({
    queryKey: shipmentKeys.all(supplierId),
    queryFn: () => mockApi.listShipments(supplierId),
  })
}

export function useShipment(id: number | string | undefined) {
  return useQuery({
    queryKey: shipmentKeys.one(id ?? ''),
    queryFn: () => mockApi.getShipment(id!),
    enabled: id != null,
  })
}

export function useCreateShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (bcSalesOrderNo: string) =>
      mockApi.createShipment({ bcSalesOrderNo, supplierId: currentSupplierId() }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.all(created.supplierId) })
    },
  })
}

export function useUpdateShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (args: { id: number | string; patch: Partial<ShipmentDto> }) =>
      mockApi.updateShipment(args.id, args.patch),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.one(updated.id) })
      qc.invalidateQueries({ queryKey: shipmentKeys.all(updated.supplierId) })
    },
  })
}

export function useSubmitShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => mockApi.submitShipment(id),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.one(updated.id) })
      qc.invalidateQueries({ queryKey: shipmentKeys.all(updated.supplierId) })
    },
  })
}
