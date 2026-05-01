import { z } from 'zod'
import { ShipmentStatus, TransportMode, ShippingUom, PackingUom } from '@/domain/enums'

export const addressSchema = z.object({
  company: z.string().default(''),
  address: z.string().default(''),
  phone: z.string().nullable().default(null),
  contact: z.string().nullable().default(null),
  vatNo: z.string().nullable().default(null),
})

export const subLineSchema = z.object({
  id: z.union([z.string(), z.number()]),
  packingLineId: z.union([z.string(), z.number()]),
  sortOrder: z.number().int(),
  palletNo: z.string().min(1),
  cartonFrom: z.number().int().min(0).default(0),
  cartonTo: z.number().int().min(0).default(0),
  cartonQty: z.number().int().min(0).default(0),
  itemQtyPerCarton: z.number().int().min(0).default(0),
  nwPerCarton: z.number().min(0).default(0),
  gwPerCarton: z.number().min(0).default(0),
  measPerCarton: z.number().min(0).default(0),
  palletHeight: z.number().nullable().default(null),
  palletWidth: z.number().nullable().default(null),
  palletLength: z.number().nullable().default(null),
  totalPalletNw: z.number().default(0),
  totalPalletGw: z.number().default(0),
  totalPalletMeas: z.number().default(0),
})

export const lineSchema = z.object({
  id: z.union([z.string(), z.number()]),
  shipmentId: z.union([z.string(), z.number()]),
  sortOrder: z.number().int(),
  bcOrderLineNo: z.string(),
  itemNo: z.string().min(1),
  description: z.string().min(1),
  containerNo: z.string().nullable().default(null),
  shippingUom: z.nativeEnum(ShippingUom),
  shippingQty: z.number().min(0),
  packingUom: z.nativeEnum(PackingUom),
  qtyPerPackingUom: z.number().min(0),
  packingNwPerUom: z.number().nullable().default(null),
  cartonFrom: z.number().nullable().default(null),
  cartonTo: z.number().nullable().default(null),
  totalNw: z.number().nullable().default(null),
  totalGw: z.number().nullable().default(null),
  totalMeas: z.number().nullable().default(null),
  subLines: z.array(subLineSchema).default([]),
})

export const shipmentFormSchema = z.object({
  id: z.union([z.string(), z.number()]),
  shipmentNo: z.string(),
  supplierId: z.number(),
  bcSalesOrderNo: z.string(),
  invoiceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  transportMode: z.nativeEnum(TransportMode),
  vesselName: z.string().nullable().default(null),
  flightNo: z.string().nullable().default(null),
  flightRoute: z.string().nullable().default(null),
  onBoardDate: z.string().nullable().default(null),
  eta: z.string().nullable().default(null),
  portOfDeparture: z.string().nullable().default(null),
  portOfDestination: z.string().nullable().default(null),
  mawbOrBlNo: z.string().nullable().default(null),
  shipTo: addressSchema,
  billTo: addressSchema,
  markContent: z.string().nullable().default(null),
  buyerPoNo: z.string().nullable().default(null),
  madeIn: z.string().nullable().default(null),
  status: z.nativeEnum(ShipmentStatus),
  packingLines: z.array(lineSchema).default([]),
})

export type ShipmentFormValues = z.infer<typeof shipmentFormSchema>
export type LineFormValues = z.infer<typeof lineSchema>
export type SubLineFormValues = z.infer<typeof subLineSchema>
