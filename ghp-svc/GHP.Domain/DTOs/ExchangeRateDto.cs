namespace GHP.Domain.DTOs;

public record ExchangeRateDto(
    string CurrencyCode,
    decimal BuyValue,
    decimal SellValue,
    DateOnly PeriodStart,
    DateOnly PeriodEnd,
    DateTime FetchedAt
);
