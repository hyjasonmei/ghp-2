using GHP.Domain.Entities;

namespace GHP.Domain.Interfaces;

public interface IExchangeRateRepository
{
    Task UpsertAsync(IEnumerable<ExchangeRate> rates, CancellationToken ct = default);
    Task<IEnumerable<ExchangeRate>> GetByDateAsync(DateOnly date, CancellationToken ct = default);
    Task<IEnumerable<ExchangeRate>> GetLatestAsync(CancellationToken ct = default);
}
