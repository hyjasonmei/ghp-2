using GHP.Domain.DTOs;
using GHP.Domain.Interfaces;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Logging;
using System.Net;

namespace GHP.Functions.Functions;

public class ExchangeRateApi(
    ILogger<ExchangeRateApi> logger,
    IExchangeRateRepository repository)
{
    /// <summary>
    /// Returns exchange rates for BC to query.
    /// GET /api/exchange-rates          → latest rates
    /// GET /api/exchange-rates?date=YYYYMMDD → rates valid on that date
    /// </summary>
    [Function(nameof(ExchangeRateApi))]
    public async Task<HttpResponseData> Run(
        [HttpTrigger(AuthorizationLevel.Function, "get", Route = "exchange-rates")] HttpRequestData req,
        CancellationToken ct)
    {
        logger.LogInformation("ExchangeRateApi called");

        IEnumerable<GHP.Domain.Entities.ExchangeRate> rates;

        if (req.Query["date"] is { } dateStr &&
            DateOnly.TryParseExact(dateStr, "yyyyMMdd", out var date))
        {
            rates = await repository.GetByDateAsync(date, ct);
        }
        else
        {
            rates = await repository.GetLatestAsync(ct);
        }

        var dtos = rates.Select(r => new ExchangeRateDto(
            r.CurrencyCode,
            r.BuyValue,
            r.SellValue,
            r.PeriodStart,
            r.PeriodEnd,
            r.FetchedAt));

        var response = req.CreateResponse(HttpStatusCode.OK);
        await response.WriteAsJsonAsync(dtos, ct);
        return response;
    }
}
