using GHP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GHP.Persistence.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<ExchangeRate> ExchangeRates => Set<ExchangeRate>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ExchangeRate>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.CurrencyCode, x.PeriodStart }).IsUnique();
            e.Property(x => x.CurrencyCode).HasMaxLength(10).IsRequired();
            e.Property(x => x.BuyValue).HasPrecision(18, 6);
            e.Property(x => x.SellValue).HasPrecision(18, 6);
        });
    }
}
