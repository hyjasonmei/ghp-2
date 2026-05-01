import { supplierFixtures } from './fixtures/suppliers'
import { userFixtures, currentUserId } from './fixtures/users'
import { shipmentFixtures } from './fixtures/shipments'
import { bcOrderFixtures } from './fixtures/bcOrders'
import { exchangeRateFixtures } from './fixtures/exchangeRates'
import type { ShipmentDto, BcOrderDto, SupplierDto, UserDto } from '@/services/types'

interface MockDb {
  suppliers: SupplierDto[]
  users: UserDto[]
  shipments: ShipmentDto[]
  bcOrders: BcOrderDto[]
  exchangeRates: typeof exchangeRateFixtures
  currentUserId: string
  shipmentSeq: number
  packingLineSeq: number
  packingSubLineSeq: number
}

function initialCurrentUserId(): string {
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('ghp-current-user') : null
  if (stored && userFixtures.some((u) => u.id === stored)) return stored
  return currentUserId
}

export const db: MockDb = {
  suppliers: structuredClone(supplierFixtures),
  users: structuredClone(userFixtures),
  shipments: structuredClone(shipmentFixtures),
  bcOrders: structuredClone(bcOrderFixtures),
  exchangeRates: structuredClone(exchangeRateFixtures),
  currentUserId: initialCurrentUserId(),
  shipmentSeq: 100,
  packingLineSeq: 1000,
  packingSubLineSeq: 10000,
}

export function nextShipmentNo(): string {
  const yy = new Date().getFullYear() % 100
  db.shipmentSeq += 1
  return `GH${yy}-${String(db.shipmentSeq).padStart(4, '0')}`
}
