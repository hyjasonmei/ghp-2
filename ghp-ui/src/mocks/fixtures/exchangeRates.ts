export interface ExchangeRateFixture {
  id: number
  currencyCode: string
  buyValue: number
  sellValue: number
  periodStart: string
  periodEnd: string
  fetchedAt: string
}

export const exchangeRateFixtures: ExchangeRateFixture[] = [
  { id: 1, currencyCode: 'USD', buyValue: 31.455, sellValue: 31.555, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 2, currencyCode: 'EUR', buyValue: 33.812, sellValue: 33.912, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 3, currencyCode: 'JPY', buyValue: 0.2078, sellValue: 0.2118, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 4, currencyCode: 'CNY', buyValue: 4.305, sellValue: 4.345, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 5, currencyCode: 'HKD', buyValue: 4.012, sellValue: 4.072, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 6, currencyCode: 'GBP', buyValue: 39.245, sellValue: 39.495, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
]
