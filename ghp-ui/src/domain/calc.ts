export interface SubLineCalcInput {
  cartonFrom: number
  cartonQty: number
  nwPerCarton: number
  gwPerCarton: number
  measPerCarton: number
}

export interface SubLineCalcOutput {
  cartonTo: number
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export function calcSubLineDerived(s: SubLineCalcInput): SubLineCalcOutput {
  if (s.cartonQty <= 0) {
    return { cartonTo: 0, totalPalletNw: 0, totalPalletGw: 0, totalPalletMeas: 0 }
  }
  return {
    cartonTo: s.cartonFrom + s.cartonQty - 1,
    totalPalletNw: round2(s.nwPerCarton * s.cartonQty),
    totalPalletGw: round2(s.gwPerCarton * s.cartonQty),
    totalPalletMeas: round2(s.measPerCarton * s.cartonQty),
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}
