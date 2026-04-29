using GHP.Domain.Entities;
using GHP.Domain.Interfaces;
using GHP.Persistence.Data;
using Microsoft.EntityFrameworkCore;

namespace GHP.Persistence.Repositories;

public class ExchangeRateRepository(AppDbContext context) : IExchangeRateRepository
{
    public async Task UpsertAsync(IEnumerable<ExchangeRate> rates, CancellationToken ct = default)
    {
        foreach (var rate in rates)
        {
            var existing = await context.ExchangeRates
                .FirstOrDefaultAsync(r => r.CurrencyCode == rate.CurrencyCode
                                       && r.PeriodStart == rate.PeriodStart, ct);
            if (existing is null)
            {
                context.ExchangeRates.Add(rate);
            }
            else
            {
                existing.BuyValue = rate.BuyValue;
                existing.SellValue = rate.SellValue;
                existing.PeriodEnd = rate.PeriodEnd;
                existing.FetchedAt = rate.FetchedAt;
            }
        }

        await context.SaveChangesAsync(ct);
    }

    public async Task<IEnumerable<ExchangeRate>> GetByDateAsync(DateOnly date, CancellationToken ct = default) =>
        await context.ExchangeRates
            .Where(r => r.PeriodStart <= date && date <= r.PeriodEnd)
            .OrderBy(r => r.CurrencyCode)
            .ToListAsync(ct);

    public async Task<IEnumerable<ExchangeRate>> GetLatestAsync(CancellationToken ct = default)
    {
        var latestStart = await context.ExchangeRates
            .MaxAsync(r => (DateOnly?)r.PeriodStart, ct);

        if (latestStart is null)
            return [];

        return await context.ExchangeRates
            .Where(r => r.PeriodStart == latestStart)
            .OrderBy(r => r.CurrencyCode)
            .ToListAsync(ct);
    }
}
