import { describe, it, expect } from 'vitest'
import { calcSubLineDerived } from '@/domain/calc'
import { calcLineDerived } from '@/domain/calc'
import { assignCartonNumbers } from '@/domain/calc'

describe('calcSubLineDerived', () => {
  it('computes CartonTo, totals from cartonFrom + cartonQty + per-carton values', () => {
    const out = calcSubLineDerived({
      cartonFrom: 1,
      cartonQty: 36,
      nwPerCarton: 16.25,
      gwPerCarton: 17.25,
      measPerCarton: 1.38,
    })

    expect(out.cartonTo).toBe(36)
    expect(out.totalPalletNw).toBeCloseTo(585, 2)
    expect(out.totalPalletGw).toBeCloseTo(621, 2)
    expect(out.totalPalletMeas).toBeCloseTo(49.68, 2)
  })

  it('handles cartonFrom > 1 correctly', () => {
    const out = calcSubLineDerived({
      cartonFrom: 37,
      cartonQty: 29,
      nwPerCarton: 16.25,
      gwPerCarton: 17.25,
      measPerCarton: 1.38,
    })

    expect(out.cartonTo).toBe(65)
  })

  it('returns zero totals when cartonQty is 0', () => {
    const out = calcSubLineDerived({
      cartonFrom: 1,
      cartonQty: 0,
      nwPerCarton: 10,
      gwPerCarton: 11,
      measPerCarton: 1,
    })

    expect(out.cartonTo).toBe(0)
    expect(out.totalPalletNw).toBe(0)
    expect(out.totalPalletGw).toBe(0)
    expect(out.totalPalletMeas).toBe(0)
  })
})

describe('calcLineDerived', () => {
  it('folds sub-line totals into line totals and computes carton range', () => {
    const out = calcLineDerived({
      subLines: [
        { cartonFrom: 1, cartonTo: 36, totalPalletNw: 585, totalPalletGw: 621, totalPalletMeas: 49.68 },
        { cartonFrom: 37, cartonTo: 65, totalPalletNw: 471.25, totalPalletGw: 500.25, totalPalletMeas: 40.02 },
      ],
    })

    expect(out.cartonFrom).toBe(1)
    expect(out.cartonTo).toBe(65)
    expect(out.totalNw).toBeCloseTo(1056.25, 2)
    expect(out.totalGw).toBeCloseTo(1121.25, 2)
    expect(out.totalMeas).toBeCloseTo(89.7, 2)
  })

  it('returns null totals when no sub-lines', () => {
    const out = calcLineDerived({ subLines: [] })
    expect(out.cartonFrom).toBeNull()
    expect(out.cartonTo).toBeNull()
    expect(out.totalNw).toBeNull()
    expect(out.totalGw).toBeNull()
    expect(out.totalMeas).toBeNull()
  })
})

describe('assignCartonNumbers', () => {
  it('numbers cartons sequentially across sub-lines in stable sort order', () => {
    const lines = [
      {
        sortOrder: 0,
        subLines: [
          { id: 'a', sortOrder: 1, cartonQty: 36 },
          { id: 'b', sortOrder: 0, cartonQty: 29 },
        ],
      },
      {
        sortOrder: 1,
        subLines: [
          { id: 'c', sortOrder: 0, cartonQty: 36 },
          { id: 'd', sortOrder: 1, cartonQty: 26 },
        ],
      },
    ]
    const out = assignCartonNumbers(lines)

    // Expected stable ordering: line0.b (1-29), line0.a (30-65), line1.c (66-101), line1.d (102-127)
    expect(out[0].subLines.find((s) => s.id === 'b')).toMatchObject({ cartonFrom: 1, cartonTo: 29 })
    expect(out[0].subLines.find((s) => s.id === 'a')).toMatchObject({ cartonFrom: 30, cartonTo: 65 })
    expect(out[1].subLines.find((s) => s.id === 'c')).toMatchObject({ cartonFrom: 66, cartonTo: 101 })
    expect(out[1].subLines.find((s) => s.id === 'd')).toMatchObject({ cartonFrom: 102, cartonTo: 127 })
  })

  it('skips zero-qty sub-lines without advancing the counter', () => {
    const lines = [{
      sortOrder: 0,
      subLines: [
        { id: 'a', sortOrder: 0, cartonQty: 10 },
        { id: 'b', sortOrder: 1, cartonQty: 0 },
        { id: 'c', sortOrder: 2, cartonQty: 5 },
      ],
    }]
    const out = assignCartonNumbers(lines)
    expect(out[0].subLines.find((s) => s.id === 'a')).toMatchObject({ cartonFrom: 1, cartonTo: 10 })
    expect(out[0].subLines.find((s) => s.id === 'b')).toMatchObject({ cartonFrom: 0, cartonTo: 0 })
    expect(out[0].subLines.find((s) => s.id === 'c')).toMatchObject({ cartonFrom: 11, cartonTo: 15 })
  })
})
