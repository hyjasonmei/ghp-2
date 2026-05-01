import { db, nextShipmentNo } from './db'
import { delay } from '@/lib/delay'
import type { ShipmentDto, BcOrderDto, AddressDto } from '@/services/types'
import { ShipmentStatus, TransportMode } from '@/domain/enums'
import { assignCartonNumbers } from '@/domain/calc'

export const mockApi = {
  async listShipments(supplierId: number): Promise<ShipmentDto[]> {
    await delay(200, 500)
    return db.shipments.filter((s) => s.supplierId === supplierId)
  },

  async getShipment(id: number | string): Promise<ShipmentDto> {
    await delay(150, 350)
    const found = db.shipments.find((s) => String(s.id) === String(id))
    if (!found) throw new Error(`Shipment ${id} not found`)
    return structuredClone(found)
  },

  async listBcOrders(): Promise<BcOrderDto[]> {
    await delay(400, 800)
    return structuredClone(db.bcOrders)
  },

  async createShipment(args: { bcSalesOrderNo: string; supplierId: number }): Promise<ShipmentDto> {
    await delay(300, 600)
    const bcOrder = db.bcOrders.find((o) => o.bcSalesOrderNo === args.bcSalesOrderNo)
    if (!bcOrder) throw new Error(`BC order ${args.bcSalesOrderNo} not found`)

    const empty: AddressDto = { company: '', address: '', phone: null, contact: null, vatNo: null }
    const newShipment: ShipmentDto = {
      id: ++db.shipmentSeq,
      shipmentNo: nextShipmentNo(),
      supplierId: args.supplierId,
      bcSalesOrderNo: args.bcSalesOrderNo,
      invoiceDate: new Date().toISOString().slice(0, 10),
      transportMode: TransportMode.AIR,
      vesselName: null, flightNo: null, flightRoute: null,
      onBoardDate: null, eta: null,
      portOfDeparture: null, portOfDestination: null,
      mawbOrBlNo: null,
      shipTo: structuredClone(bcOrder.shipTo) ?? empty,
      billTo: structuredClone(bcOrder.billTo) ?? empty,
      markContent: null,
      buyerPoNo: bcOrder.buyerPoNo,
      madeIn: bcOrder.madeIn,
      status: ShipmentStatus.Draft,
      bcSynced: false, bcSyncedAt: null, bcSyncError: null,
      remarks: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: db.currentUserId,
      packingLines: bcOrder.lines.map((line, idx) => ({
        id: ++db.packingLineSeq,
        shipmentId: db.shipmentSeq,
        sortOrder: idx,
        bcOrderLineNo: line.bcOrderLineNo,
        itemNo: line.itemNo,
        description: line.description,
        containerNo: null,
        shippingUom: 2 /* PCS */,
        shippingQty: line.outstandingQty,
        packingUom: 0 /* CTN */,
        qtyPerPackingUom: 1000,
        packingNwPerUom: null,
        cartonFrom: null, cartonTo: null,
        totalNw: null, totalGw: null, totalMeas: null,
        subLines: [],
      })),
    }
    db.shipments.unshift(newShipment)
    return structuredClone(newShipment)
  },

  async updateShipment(id: number | string, patch: Partial<ShipmentDto>): Promise<ShipmentDto> {
    await delay(200, 500)
    const idx = db.shipments.findIndex((s) => String(s.id) === String(id))
    if (idx === -1) throw new Error(`Shipment ${id} not found`)
    db.shipments[idx] = {
      ...db.shipments[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    return structuredClone(db.shipments[idx])
  },

  async submitShipment(id: number | string): Promise<ShipmentDto> {
    await delay(400, 800)
    const idx = db.shipments.findIndex((s) => String(s.id) === String(id))
    if (idx === -1) throw new Error(`Shipment ${id} not found`)
    const s = db.shipments[idx]
    if (s.status !== ShipmentStatus.Draft) throw new Error('Only Draft can be submitted')

    // Run final carton numbering
    const numbered = assignCartonNumbers(s.packingLines.map((l) => ({
      sortOrder: l.sortOrder,
      subLines: l.subLines.map((sl) => ({ id: sl.id, sortOrder: sl.sortOrder, cartonQty: sl.cartonQty })),
    })))
    const subById = new Map<string | number, { cartonFrom: number; cartonTo: number }>()
    numbered.forEach((line) => line.subLines.forEach((sl) => {
      const numbered = sl as unknown as { id: string | number; cartonFrom: number; cartonTo: number }
      subById.set(numbered.id, { cartonFrom: numbered.cartonFrom, cartonTo: numbered.cartonTo })
    }))
    s.packingLines = s.packingLines.map((l) => ({
      ...l,
      subLines: l.subLines.map((sl) => {
        const n = subById.get(sl.id)
        return n ? { ...sl, cartonFrom: n.cartonFrom, cartonTo: n.cartonTo } : sl
      }),
    }))
    s.status = ShipmentStatus.Submitted
    s.updatedAt = new Date().toISOString()
    return structuredClone(s)
  },
}
