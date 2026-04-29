using System.Text.Json.Serialization;

namespace GHP.Domain.DTOs;

public record ExchangeRateSourceResponse(
    [property: JsonPropertyName("start")] string Start,
    [property: JsonPropertyName("end")] string End,
    [property: JsonPropertyName("items")] List<ExchangeRateSourceItem> Items
);

public record ExchangeRateSourceItem(
    [property: JsonPropertyName("code")] string Code,
    [property: JsonPropertyName("buyValue")] string BuyValue,
    [property: JsonPropertyName("sellValue")] string SellValue
);
