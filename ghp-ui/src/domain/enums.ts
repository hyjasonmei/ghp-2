export enum SupplierRole {
  Owner = 0,
  Member = 1,
}

export enum TransportMode {
  AIR = 0,
  SEA = 1,
  TRUCK = 2,
}

export enum ShipmentStatus {
  Draft = 0,
  Submitted = 1,
  Confirmed = 2,
  Posted = 3,
}

export enum ShippingUom {
  PAL = 0,
  CTN = 1,
  PCS = 2,
}

export enum PackingUom {
  CTN = 0,
  PCS = 1,
}

export const TransportModeLabel: Record<TransportMode, { zh: string; en: string }> = {
  [TransportMode.AIR]: { zh: '空運', en: 'AIR' },
  [TransportMode.SEA]: { zh: '海運', en: 'SEA' },
  [TransportMode.TRUCK]: { zh: '陸運', en: 'TRUCK' },
}

export const ShipmentStatusLabel: Record<ShipmentStatus, { zh: string; en: string }> = {
  [ShipmentStatus.Draft]: { zh: '草稿', en: 'Draft' },
  [ShipmentStatus.Submitted]: { zh: '已提交', en: 'Submitted' },
  [ShipmentStatus.Confirmed]: { zh: '已確認', en: 'Confirmed' },
  [ShipmentStatus.Posted]: { zh: '已過帳', en: 'Posted' },
}

export const ShippingUomLabel: Record<ShippingUom, string> = {
  [ShippingUom.PAL]: 'PAL',
  [ShippingUom.CTN]: 'CTN',
  [ShippingUom.PCS]: 'PCS',
}

export const PackingUomLabel: Record<PackingUom, string> = {
  [PackingUom.CTN]: 'CTN',
  [PackingUom.PCS]: 'PCS',
}
