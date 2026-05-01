import type {
  ShipmentStatus,
  TransportMode,
  ShippingUom,
  PackingUom,
  SupplierRole,
} from '@/domain/enums'

export interface SupplierDto {
  id: number
  code: string | null
  companyName: string
  taxId: string | null
  phone: string | null
  address: string | null
  bankName: string | null
  bankAccount: string | null
  isApproved: boolean
}

export interface UserDto {
  id: string
  userName: string
  email: string
  contactName: string
  phone: string | null
  supplierId: number | null
  supplierRole: SupplierRole
  isApproved: boolean
  isAdmin: boolean
}

export interface AddressDto {
  company: string
  address: string
  phone: string | null
  contact: string | null
  vatNo: string | null
}

export interface PackingSubLineDto {
  id: number | string
  packingLineId: number | string
  sortOrder: number
  palletNo: string
  cartonFrom: number
  cartonTo: number
  cartonQty: number
  itemQtyPerCarton: number
  nwPerCarton: number
  gwPerCarton: number
  measPerCarton: number
  palletHeight: number | null
  palletWidth: number | null
  palletLength: number | null
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export interface PackingLineDto {
  id: number | string
  shipmentId: number | string
  sortOrder: number
  bcOrderLineNo: string
  itemNo: string
  description: string
  containerNo: string | null
  shippingUom: ShippingUom
  shippingQty: number
  packingUom: PackingUom
  qtyPerPackingUom: number
  packingNwPerUom: number | null
  cartonFrom: number | null
  cartonTo: number | null
  totalNw: number | null
  totalGw: number | null
  totalMeas: number | null
  subLines: PackingSubLineDto[]
}

export interface ShipmentDto {
  id: number | string
  shipmentNo: string
  supplierId: number
  bcSalesOrderNo: string
  invoiceDate: string                   // YYYY-MM-DD
  transportMode: TransportMode
  vesselName: string | null
  flightNo: string | null
  flightRoute: string | null
  onBoardDate: string | null
  eta: string | null
  portOfDeparture: string | null
  portOfDestination: string | null
  mawbOrBlNo: string | null
  shipTo: AddressDto
  billTo: AddressDto
  markContent: string | null
  buyerPoNo: string | null
  madeIn: string | null
  status: ShipmentStatus
  bcSynced: boolean
  bcSyncedAt: string | null
  bcSyncError: string | null
  remarks: string | null
  createdAt: string
  updatedAt: string
  createdBy: string
  packingLines: PackingLineDto[]
}

export interface BcOrderLineDto {
  bcOrderLineNo: string
  itemNo: string
  description: string
  outstandingQty: number
}

export interface BcOrderDto {
  bcSalesOrderNo: string
  buyerPoNo: string | null
  shipTo: AddressDto
  billTo: AddressDto
  madeIn: string | null
  lines: BcOrderLineDto[]
}
