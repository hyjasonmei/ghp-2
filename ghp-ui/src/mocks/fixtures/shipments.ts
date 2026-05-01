import { ShipmentStatus, TransportMode, ShippingUom, PackingUom } from '@/domain/enums'
import type { ShipmentDto, AddressDto } from '@/services/types'

const shipTo: AddressDto = {
  company: 'AMTROL-ALFA',
  address: 'Estrada Nacional 206, km. 38 Brito,\nApartado 37- 48 Guimaraes 4805-026\nPortugal',
  phone: '+351 253 540 200',
  contact: 'Eduardo Costa',
  vatNo: 'PT500216738',
}

const billTo: AddressDto = {
  company: 'AMTROL-ALFA Metalomecanica S.A.',
  address: 'GUIMARAES, PORTUGAL',
  phone: null,
  contact: null,
  vatNo: 'PT500216738',
}

// Reference: refs/GH_Packing List.xlsx — used for the Posted shipment
export const shipmentFixtures: ShipmentDto[] = [
  // 1. Posted — full xlsx-matching shipment
  {
    id: 1, shipmentNo: 'GH26-0029', supplierId: 1, bcSalesOrderNo: 'SO-2026-0029',
    invoiceDate: '2026-01-26',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'EY899', flightRoute: 'TPE-AUH EY899/27JAN, AUH-LIS EY099/29JAN',
    onBoardDate: '2026-01-27', eta: '2026-01-29',
    portOfDeparture: 'TAICHUNG, TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: '607-52236236',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 176463\nC/NO. 1-127\nMADE IN TAIWAN\nR.O.C.',
    buyerPoNo: '176463', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Posted, bcSynced: true, bcSyncedAt: '2026-01-26T10:00:00Z', bcSyncError: null,
    remarks: null,
    createdAt: '2026-01-25T08:00:00Z', updatedAt: '2026-01-26T10:00:00Z', createdBy: 'user-owner-001',
    packingLines: [{
      id: 1, shipmentId: 1, sortOrder: 0,
      bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231',
      description: 'TILT VALVE PRETO PW260/PT325 PSI (V0401006)',
      containerNo: null,
      shippingUom: ShippingUom.PCS, shippingQty: 127000,
      packingUom: PackingUom.CTN, qtyPerPackingUom: 1000,
      packingNwPerUom: 16.25,
      cartonFrom: 1, cartonTo: 127, totalNw: 1907.5, totalGw: 2034.5, totalMeas: 175.26,
      subLines: [
        { id: 1, packingLineId: 1, sortOrder: 0, palletNo: 'PAL01', cartonFrom: 1, cartonTo: 36, cartonQty: 36, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 585, totalPalletGw: 621, totalPalletMeas: 49.68 },
        { id: 2, packingLineId: 1, sortOrder: 1, palletNo: 'PAL02', cartonFrom: 37, cartonTo: 65, cartonQty: 29, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 471.25, totalPalletGw: 500.25, totalPalletMeas: 40.02 },
        { id: 3, packingLineId: 1, sortOrder: 2, palletNo: 'PAL03', cartonFrom: 66, cartonTo: 101, cartonQty: 36, itemQtyPerCarton: 1000, nwPerCarton: 11.39, gwPerCarton: 12.39, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 410.04, totalPalletGw: 446.04, totalPalletMeas: 49.68 },
        { id: 4, packingLineId: 1, sortOrder: 3, palletNo: 'PAL04', cartonFrom: 102, cartonTo: 127, cartonQty: 26, itemQtyPerCarton: 1000, nwPerCarton: 18.15, gwPerCarton: 19.15, measPerCarton: 1.38, palletHeight: 102, palletWidth: 114, palletLength: 114, totalPalletNw: 471.9, totalPalletGw: 497.9, totalPalletMeas: 35.88 },
      ],
    }],
  },

  // 2. Confirmed
  {
    id: 2, shipmentNo: 'GH26-0030', supplierId: 1, bcSalesOrderNo: 'SO-2026-0030',
    invoiceDate: '2026-02-15',
    transportMode: TransportMode.SEA,
    vesselName: 'OOCL VIOLET V-007E', flightNo: null, flightRoute: null,
    onBoardDate: '2026-02-18', eta: '2026-03-15',
    portOfDeparture: 'KAOHSIUNG, TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: 'OOLU2503151234',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 177200\nMADE IN TAIWAN',
    buyerPoNo: '177200', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Confirmed, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-02-10T08:00:00Z', updatedAt: '2026-02-16T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [],
  },

  // 3. Submitted
  {
    id: 3, shipmentNo: 'GH26-0031', supplierId: 1, bcSalesOrderNo: 'SO-2026-0031',
    invoiceDate: '2026-04-01',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'CI51', flightRoute: 'TPE-LAX CI51/02APR',
    onBoardDate: '2026-04-02', eta: '2026-04-02',
    portOfDeparture: 'TAIPEI, TAIWAN', portOfDestination: 'LOS ANGELES',
    mawbOrBlNo: '297-12345678',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 177500',
    buyerPoNo: '177500', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Submitted, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-03-30T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z', createdBy: 'user-member-001',
    packingLines: [],
  },

  // 4. Draft (with some packing lines)
  {
    id: 4, shipmentNo: 'GH26-0032', supplierId: 1, bcSalesOrderNo: 'SO-2026-0042',
    invoiceDate: '2026-04-28',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'EY899', flightRoute: 'TPE-AUH EY899/29APR',
    onBoardDate: '2026-04-29', eta: '2026-05-01',
    portOfDeparture: 'TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 178201',
    buyerPoNo: '178201', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Draft, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-04-27T08:00:00Z', updatedAt: '2026-04-28T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [{
      id: 10, shipmentId: 4, sortOrder: 0,
      bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231',
      description: 'TILT VALVE PRETO PW260/PT325 PSI',
      containerNo: null,
      shippingUom: ShippingUom.PCS, shippingQty: 50000,
      packingUom: PackingUom.CTN, qtyPerPackingUom: 1000,
      packingNwPerUom: 16.25,
      cartonFrom: null, cartonTo: null, totalNw: null, totalGw: null, totalMeas: null,
      subLines: [
        { id: 100, packingLineId: 10, sortOrder: 0, palletNo: 'PAL01', cartonFrom: 1, cartonTo: 25, cartonQty: 25, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 406.25, totalPalletGw: 431.25, totalPalletMeas: 34.5 },
      ],
    }],
  },

  // 5. Draft (empty)
  {
    id: 5, shipmentNo: 'GH26-0033', supplierId: 1, bcSalesOrderNo: 'SO-2026-0043',
    invoiceDate: '2026-04-30',
    transportMode: TransportMode.SEA,
    vesselName: null, flightNo: null, flightRoute: null,
    onBoardDate: null, eta: null,
    portOfDeparture: null, portOfDestination: null,
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: null, buyerPoNo: null, madeIn: null,
    status: ShipmentStatus.Draft, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-04-30T08:00:00Z', updatedAt: '2026-04-30T08:00:00Z', createdBy: 'user-member-001',
    packingLines: [],
  },

  // 6. Posted with BC sync error
  {
    id: 6, shipmentNo: 'GH26-0028', supplierId: 1, bcSalesOrderNo: 'SO-2026-0028',
    invoiceDate: '2026-01-10',
    transportMode: TransportMode.TRUCK,
    vesselName: null, flightNo: null, flightRoute: null,
    onBoardDate: '2026-01-10', eta: '2026-01-12',
    portOfDeparture: null, portOfDestination: null,
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 176010',
    buyerPoNo: '176010', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Posted, bcSynced: false, bcSyncedAt: null,
    bcSyncError: 'BC API timeout (mocked)',
    remarks: null, createdAt: '2026-01-09T08:00:00Z', updatedAt: '2026-01-10T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [],
  },
]
