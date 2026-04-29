using GHP.Domain.DTOs;
using GHP.Domain.Entities;
using GHP.Domain.Interfaces;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace GHP.Functions.Functions;

public class ExchangeRateCrawler(
    ILogger<ExchangeRateCrawler> logger,
    IHttpClientFactory httpClientFactory,
    IConfiguration configuration,
    IExchangeRateRepository repository)
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };

    [Function(nameof(ExchangeRateCrawler))]
    public async Task Run([TimerTrigger("%ExchangeRateCrawlerSchedule%")] TimerInfo timerInfo,
        CancellationToken ct)
    {
        if (timerInfo.IsPastDue)
            logger.LogWarning("ExchangeRateCrawler is running late");

        var url = configuration["ExchangeRateSourceUrl"]
            ?? throw new InvalidOperationException("ExchangeRateSourceUrl is not configured");

        logger.LogInformation("Crawling exchange rates from {Url}", url);

        using var client = httpClientFactory.CreateClient();
        var json = await client.GetStringAsync(url, ct);

        var payload = JsonSerializer.Deserialize<ExchangeRateSourceResponse>(json, JsonOptions)
            ?? throw new InvalidOperationException("Failed to deserialize exchange rate response");

        var periodStart = DateOnly.ParseExact(payload.Start, "yyyyMMdd");
        var periodEnd = DateOnly.ParseExact(payload.End, "yyyyMMdd");
        var fetchedAt = DateTime.UtcNow;

        var rates = payload.Items
            .Where(i => decimal.TryParse(i.BuyValue, out _) && decimal.TryParse(i.SellValue, out _))
            .Select(i => new ExchangeRate
            {
                CurrencyCode = i.Code,
                BuyValue = decimal.Parse(i.BuyValue),
                SellValue = decimal.Parse(i.SellValue),
                PeriodStart = periodStart,
                PeriodEnd = periodEnd,
                FetchedAt = fetchedAt
            });

        await repository.UpsertAsync(rates, ct);

        logger.LogInformation("ExchangeRateCrawler saved {Count} rates for period {Start}–{End}",
            payload.Items.Count, payload.Start, payload.End);
    }
}
