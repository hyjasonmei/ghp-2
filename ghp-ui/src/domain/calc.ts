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

export interface LineCalcSubLine {
  cartonFrom: number
  cartonTo: number
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export interface LineCalcInput {
  subLines: LineCalcSubLine[]
}

export interface LineCalcOutput {
  cartonFrom: number | null
  cartonTo: number | null
  totalNw: number | null
  totalGw: number | null
  totalMeas: number | null
}

export function calcLineDerived(line: LineCalcInput): LineCalcOutput {
  if (line.subLines.length === 0) {
    return { cartonFrom: null, cartonTo: null, totalNw: null, totalGw: null, totalMeas: null }
  }
  return {
    cartonFrom: Math.min(...line.subLines.map((s) => s.cartonFrom)),
    cartonTo: Math.max(...line.subLines.map((s) => s.cartonTo)),
    totalNw: round2(line.subLines.reduce((a, s) => a + s.totalPalletNw, 0)),
    totalGw: round2(line.subLines.reduce((a, s) => a + s.totalPalletGw, 0)),
    totalMeas: round2(line.subLines.reduce((a, s) => a + s.totalPalletMeas, 0)),
  }
}
