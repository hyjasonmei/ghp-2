import type { BcOrderDto, AddressDto } from '@/services/types'

const amtrolShipTo: AddressDto = {
  company: 'AMTROL-ALFA',
  address: 'Estrada Nacional 206, km. 38 Brito,\nApartado 37- 48 Guimaraes 4805-026\nPortugal',
  phone: '+351 253 540 200',
  contact: 'Eduardo Costa',
  vatNo: 'PT500216738',
}

const amtrolBillTo: AddressDto = {
  company: 'AMTROL-ALFA Metalomecanica S.A.',
  address: 'GUIMARAES, PORTUGAL',
  phone: null,
  contact: null,
  vatNo: 'PT500216738',
}

export const bcOrderFixtures: BcOrderDto[] = [
  {
    bcSalesOrderNo: 'SO-2026-0042',
    buyerPoNo: '178201',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231', description: 'TILT VALVE PRETO PW260/PT325 PSI (V0401006)', outstandingQty: 50000 },
    ],
  },
  {
    bcSalesOrderNo: 'SO-2026-0043',
    buyerPoNo: '178215',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00099', description: 'REGULATOR ASSY 30PSI', outstandingQty: 12000 },
      { bcOrderLineNo: '20000', itemNo: 'CC.VALCOM.00100', description: 'REGULATOR ASSY 60PSI', outstandingQty: 8000 },
    ],
  },
  {
    bcSalesOrderNo: 'SO-2026-0044',
    buyerPoNo: '178301',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00450', description: 'BURNER ASSY STD', outstandingQty: 5000 },
    ],
  },
]
