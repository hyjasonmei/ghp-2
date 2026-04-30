# GHP — Database Design / 資料庫設計

> Derived from: `refs/PO_structure.md`, prototype UI analysis, `project-brief.md`, `tech-skeleton.md`  
> Engine: EF Core 10 · SQLite (dev) · SQL Server (prod)

---

## Entity Relationship Overview / 實體關係總覽

```
Suppliers (供應商 / 公司)
    │
    ├── 1:N ── AspNetUsers (AppUser)        ← 一個供應商可有多位使用者
    │
    └── 1:N ── Shipments ──── 1:N ──── PackingLines
                                              │
                                              └── 1:N ──── PackingSubLines

ExchangeRates  (standalone, no FK)
```

**Two-layer principle / 兩層設計原則：**
- `Supplier` is the **company** (BC vendor entity) — owns shipments, holds tax/bank info
- `AppUser` is an **individual user** belonging to a Supplier — owns credentials & contact info
- One Supplier may have many AppUsers (e.g. one for shipping, one for finance)
- `Shipment.SupplierId` ties shipments to the company; `Shipment.CreatedBy` records which user keyed it in

---

## Tables / 資料表

---

### 1. Suppliers (供應商 / 公司)

The company entity. Holds all company-level info (tax, bank, address). Each Supplier maps to exactly one BC vendor.

| Column | Type | Notes |
|--------|------|-------|
| Id | int PK IDENTITY | |
| Code | nvarchar(50) NULL UNIQUE | BC vendor code (mapped on approval) |
| CompanyName | nvarchar(200) NOT NULL | 公司名稱 |
| TaxId | nvarchar(20) NULL UNIQUE | 統一編號 (used for de-duplication on registration) |
| Phone | nvarchar(50) NULL | 公司電話 |
| Address | nvarchar(500) NULL | 公司地址 |
| BankName | nvarchar(100) NULL | 銀行名稱 |
| BankAccount | nvarchar(50) NULL | 銀行帳號 |
| IsApproved | bit NOT NULL DEFAULT 0 | admin must approve company before any of its users can log in |
| ApprovedAt | datetime2 NULL | |
| ApprovedBy | nvarchar(450) NULL | FK → AspNetUsers.Id (admin) |
| CreatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |
| UpdatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |

**Indexes:**
- `IX_Suppliers_IsApproved` on `IsApproved` (admin pending list query)
- `UQ_Suppliers_TaxId` UNIQUE on `TaxId` (registration de-dup)
- `UQ_Suppliers_Code` UNIQUE on `Code` (BC mapping)

---

### 2. AppUser (extends ASP.NET Identity)

The individual user account. Maps to `AspNetUsers` via `IdentityUser`. Belongs to a Supplier (except admin users, where SupplierId is NULL).

| Column | Type | Notes |
|--------|------|-------|
| Id | nvarchar(450) PK | Identity default (GUID string) |
| UserName | nvarchar(256) | login handle |
| Email | nvarchar(256) | |
| PasswordHash | nvarchar(max) | Identity managed |
| SupplierId | int NULL FK → Suppliers.Id | NULL only for admin users |
| ContactName | nvarchar(100) NOT NULL | 聯絡人姓名 |
| Phone | nvarchar(50) NULL | 個人聯絡電話 |
| SupplierRole | tinyint NOT NULL DEFAULT 1 | 0=Owner 1=Member (within the Supplier) |
| IsApproved | bit NOT NULL DEFAULT 0 | admin / Owner must activate before login |
| ApprovedAt | datetime2 NULL | set when approved |
| ApprovedBy | nvarchar(450) NULL | FK → AspNetUsers.Id (admin or Owner) |
| RegisteredAt | datetime2 NOT NULL | |
| IsAdmin | bit NOT NULL DEFAULT 0 | system admin flag (orthogonal to SupplierRole) |

**Indexes:**
- `IX_AppUser_SupplierId` on `SupplierId`
- `IX_AppUser_IsApproved` on `IsApproved` (admin pending list query)

**Note:** Company info (CompanyName, TaxId, Address, BankName, BankAccount) lives on **Supplier**, not AppUser. Multiple users in the same company share one Supplier row.

---

### 3. Shipments (出貨單頭)

| Column | Type | Notes |
|--------|------|-------|
| Id | int PK IDENTITY | |
| ShipmentNo | nvarchar(20) NOT NULL UNIQUE | auto-generated e.g. GH26-0029 |
| SupplierId | int NOT NULL FK → Suppliers.Id | the company that owns this shipment |
| BcSalesOrderNo | nvarchar(50) NOT NULL | BC Sales Order No. |
| InvoiceDate | date NOT NULL | |
| TransportMode | tinyint NOT NULL | 0=AIR 1=SEA 2=TRUCK |
| VesselName | nvarchar(100) NULL | SEA |
| FlightNo | nvarchar(50) NULL | AIR e.g. EY899 |
| FlightRoute | nvarchar(100) NULL | AIR e.g. TPE-AUH EY899/27JAN |
| OnBoardDate | date NULL | |
| Eta | date NULL | |
| PortOfDeparture | nvarchar(100) NULL | |
| PortOfDestination | nvarchar(100) NULL | |
| MawbOrBlNo | nvarchar(100) NULL | MAWB (air) or B/L (sea) |
| ShipToCompany | nvarchar(200) NULL | from BC, overridable |
| ShipToAddress | nvarchar(500) NULL | |
| ShipToPhone | nvarchar(50) NULL | |
| ShipToContact | nvarchar(100) NULL | |
| ShipToVatNo | nvarchar(50) NULL | |
| BillToCompany | nvarchar(200) NULL | from BC, overridable |
| BillToAddress | nvarchar(500) NULL | |
| BillToPhone | nvarchar(50) NULL | |
| BillToContact | nvarchar(100) NULL | |
| BillToVatNo | nvarchar(50) NULL | |
| MarkContent | nvarchar(1000) NULL | 嘜頭多行文字 |
| BuyerPoNo | nvarchar(100) NULL | Buyer PO# |
| MadeIn | nvarchar(100) NULL | Country of origin |
| Status | tinyint NOT NULL DEFAULT 0 | 0=Draft 1=Submitted 2=Confirmed 3=Posted |
| BcSynced | bit NOT NULL DEFAULT 0 | written back to BC |
| BcSyncedAt | datetime2 NULL | |
| BcSyncError | nvarchar(500) NULL | last sync error message |
| Remarks | nvarchar(1000) NULL | 備註 (supplier notes on shipment) |
| CreatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |
| UpdatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |
| CreatedBy | nvarchar(450) NOT NULL FK → AspNetUsers.Id | which user keyed it in |

**Indexes:**
- `IX_Shipments_SupplierId` on `SupplierId`
- `IX_Shipments_BcSalesOrderNo` on `BcSalesOrderNo`
- `IX_Shipments_Status` on `Status`
- `UQ_Shipments_ShipmentNo` UNIQUE on `ShipmentNo`

---

### 4. PackingLines (品項明細)

| Column | Type | Notes |
|--------|------|-------|
| Id | int PK IDENTITY | |
| ShipmentId | int NOT NULL FK → Shipments.Id | cascade delete |
| SortOrder | int NOT NULL DEFAULT 0 | display order |
| BcOrderLineNo | nvarchar(50) NOT NULL | BC Sales Order Line No. |
| ItemNo | nvarchar(50) NOT NULL | 品號 |
| Description | nvarchar(500) NOT NULL | 品名 |
| ContainerNo | nvarchar(50) NULL | |
| ShippingUom | tinyint NOT NULL | 0=PAL 1=CTN 2=PCS |
| ShippingQty | decimal(18,4) NOT NULL | |
| PackingUom | tinyint NOT NULL | 0=CTN 1=PCS |
| QtyPerPackingUom | decimal(18,4) NOT NULL | 每箱數量 |
| PackingNwPerUom | decimal(18,4) NULL | N.W. per carton (KGS) |
| CartonFrom | int NULL | auto-calculated, stored for PDF |
| CartonTo | int NULL | auto-calculated, stored for PDF |
| TotalNw | decimal(18,4) NULL | auto-calculated (KGS) |
| TotalGw | decimal(18,4) NULL | auto-calculated (KGS) |
| TotalMeas | decimal(18,4) NULL | auto-calculated (CUFT) |
| CreatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |
| UpdatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |

**Index:** `IX_PackingLines_ShipmentId` on `ShipmentId`

---

### 5. PackingSubLines (棧板明細)

| Column | Type | Notes |
|--------|------|-------|
| Id | int PK IDENTITY | |
| PackingLineId | int NOT NULL FK → PackingLines.Id | cascade delete |
| SortOrder | int NOT NULL DEFAULT 0 | pallet sequence |
| PalletNo | nvarchar(20) NOT NULL | PAL01, PAL02, ... |
| CartonFrom | int NOT NULL | carton number start |
| CartonTo | int NOT NULL | carton number end (= CartonFrom + CartonQty - 1) |
| CartonQty | int NOT NULL | number of cartons on this pallet |
| ItemQtyPerCarton | int NOT NULL | units per box |
| NwPerCarton | decimal(18,4) NOT NULL | KGS |
| GwPerCarton | decimal(18,4) NOT NULL | KGS |
| MeasPerCarton | decimal(18,4) NOT NULL | CUFT |
| PalletHeight | decimal(10,2) NULL | CM |
| PalletWidth | decimal(10,2) NULL | CM |
| PalletLength | decimal(10,2) NULL | CM |
| TotalPalletNw | decimal(18,4) NOT NULL | = NwPerCarton × CartonQty |
| TotalPalletGw | decimal(18,4) NOT NULL | = GwPerCarton × CartonQty |
| TotalPalletMeas | decimal(18,4) NOT NULL | = MeasPerCarton × CartonQty |
| CreatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |
| UpdatedAt | datetime2 NOT NULL DEFAULT GETUTCDATE() | |

**Index:** `IX_PackingSubLines_PackingLineId` on `PackingLineId`

---

### 6. ExchangeRates (匯率)

| Column | Type | Notes |
|--------|------|-------|
| Id | int PK IDENTITY | |
| CurrencyCode | nvarchar(10) NOT NULL | ISO 4217 e.g. USD |
| BuyValue | decimal(18,6) NOT NULL | 買入匯率 vs TWD |
| SellValue | decimal(18,6) NOT NULL | 賣出匯率 vs TWD |
| PeriodStart | date NOT NULL | from JSON "start" field |
| PeriodEnd | date NOT NULL | from JSON "end" field |
| FetchedAt | datetime2 NOT NULL | when crawler ran |

**Indexes:**
- `IX_ExchangeRates_CurrencyCode_PeriodStart` on `(CurrencyCode, PeriodStart)` — used for upsert
- `IX_ExchangeRates_PeriodStart` on `PeriodStart` — used for date range queries

---

## EF Core Entity Summary (C#)

```csharp
// Domain/Entities/Supplier.cs
public class Supplier
{
    public int      Id           { get; set; }
    public string?  Code         { get; set; }      // BC vendor code
    public string   CompanyName  { get; set; } = "";
    public string?  TaxId        { get; set; }
    public string?  Phone        { get; set; }
    public string?  Address      { get; set; }
    public string?  BankName     { get; set; }
    public string?  BankAccount  { get; set; }
    public bool     IsApproved   { get; set; }
    public DateTime? ApprovedAt  { get; set; }
    public string?  ApprovedBy   { get; set; }
    public DateTime CreatedAt    { get; set; }
    public DateTime UpdatedAt    { get; set; }
    public ICollection<AppUser>  Users     { get; set; } = [];
    public ICollection<Shipment> Shipments { get; set; } = [];
}

// Domain/Entities/AppUser.cs
public class AppUser : IdentityUser
{
    public int?   SupplierId    { get; set; }   // null only for admin users
    public Supplier? Supplier   { get; set; }
    public string ContactName   { get; set; } = "";
    public string? Phone        { get; set; }
    public SupplierRole SupplierRole { get; set; }  // Owner | Member
    public bool   IsApproved    { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ApprovedBy   { get; set; }
    public DateTime RegisteredAt { get; set; }
    public bool   IsAdmin       { get; set; }
}

// Domain/Entities/Shipment.cs
public class Shipment
{
    public int     Id          { get; set; }
    public string  ShipmentNo  { get; set; } = "";
    public int     SupplierId  { get; set; }
    public Supplier Supplier   { get; set; } = null!;
    public string  BcSalesOrderNo { get; set; } = "";
    public DateOnly InvoiceDate { get; set; }
    public TransportMode TransportMode { get; set; }
    public string? VesselName  { get; set; }
    public string? FlightNo    { get; set; }
    public string? FlightRoute { get; set; }
    public DateOnly? OnBoardDate { get; set; }
    public DateOnly? Eta        { get; set; }
    public string? PortOfDeparture   { get; set; }
    public string? PortOfDestination { get; set; }
    public string? MawbOrBlNo  { get; set; }
    // Ship To / Bill To (6 fields each — omitted for brevity)
    public string? MarkContent { get; set; }
    public string? BuyerPoNo   { get; set; }
    public string? MadeIn      { get; set; }
    public ShipmentStatus Status { get; set; }
    public bool    BcSynced    { get; set; }
    public DateTime? BcSyncedAt { get; set; }
    public string? BcSyncError { get; set; }
    public DateTime CreatedAt  { get; set; }
    public DateTime UpdatedAt  { get; set; }
    public string  CreatedBy   { get; set; } = "";
    public ICollection<PackingLine> PackingLines { get; set; } = [];
}

// Domain/Constants/Enums.cs
public enum SupplierRole   { Owner = 0, Member = 1 }
public enum TransportMode  { AIR = 0, SEA = 1, TRUCK = 2 }
public enum ShipmentStatus { Draft = 0, Submitted = 1, Confirmed = 2, Posted = 3 }
public enum ShippingUom    { PAL = 0, CTN = 1, PCS = 2 }
public enum PackingUom     { CTN = 0, PCS = 1 }

// Domain/Entities/PackingLine.cs
public class PackingLine
{
    public int     Id            { get; set; }
    public int     ShipmentId    { get; set; }
    public Shipment Shipment     { get; set; } = null!;
    public int     SortOrder     { get; set; }
    public string  BcOrderLineNo { get; set; } = "";
    public string  ItemNo        { get; set; } = "";
    public string  Description   { get; set; } = "";
    public string? ContainerNo   { get; set; }
    public ShippingUom ShippingUom { get; set; }
    public decimal ShippingQty   { get; set; }
    public PackingUom  PackingUom { get; set; }
    public decimal QtyPerPackingUom { get; set; }
    public decimal? PackingNwPerUom { get; set; }
    public int?    CartonFrom    { get; set; }
    public int?    CartonTo      { get; set; }
    public decimal? TotalNw      { get; set; }
    public decimal? TotalGw      { get; set; }
    public decimal? TotalMeas    { get; set; }
    public DateTime CreatedAt    { get; set; }
    public DateTime UpdatedAt    { get; set; }
    public ICollection<PackingSubLine> PackingSubLines { get; set; } = [];
}

// Domain/Entities/PackingSubLine.cs
public class PackingSubLine
{
    public int     Id             { get; set; }
    public int     PackingLineId  { get; set; }
    public PackingLine PackingLine { get; set; } = null!;
    public int     SortOrder      { get; set; }
    public string  PalletNo       { get; set; } = "";
    public int     CartonFrom     { get; set; }
    public int     CartonTo       { get; set; }
    public int     CartonQty      { get; set; }
    public int     ItemQtyPerCarton { get; set; }
    public decimal NwPerCarton    { get; set; }
    public decimal GwPerCarton    { get; set; }
    public decimal MeasPerCarton  { get; set; }
    public decimal? PalletHeight  { get; set; }
    public decimal? PalletWidth   { get; set; }
    public decimal? PalletLength  { get; set; }
    public decimal TotalPalletNw  { get; set; }
    public decimal TotalPalletGw  { get; set; }
    public decimal TotalPalletMeas { get; set; }
    public DateTime CreatedAt     { get; set; }
    public DateTime UpdatedAt     { get; set; }
}

// Domain/Entities/ExchangeRate.cs
public class ExchangeRate
{
    public int      Id           { get; set; }
    public string   CurrencyCode { get; set; } = "";
    public decimal  BuyValue     { get; set; }
    public decimal  SellValue    { get; set; }
    public DateOnly PeriodStart  { get; set; }
    public DateOnly PeriodEnd    { get; set; }
    public DateTime FetchedAt    { get; set; }
}
```

---

## Auto-Calculation Rules / 自動計算規則

| Target field | Formula | When |
|---|---|---|
| `PackingSubLine.CartonTo` | `CartonFrom + CartonQty - 1` | on save |
| `PackingSubLine.TotalPalletNw` | `NwPerCarton × CartonQty` | on save |
| `PackingSubLine.TotalPalletGw` | `GwPerCarton × CartonQty` | on save |
| `PackingSubLine.TotalPalletMeas` | `MeasPerCarton × CartonQty` | on save |
| `PackingLine.CartonFrom` | min `CartonFrom` across sub-lines | recalc on sub-line change |
| `PackingLine.CartonTo` | max `CartonTo` across sub-lines | recalc on sub-line change |
| `PackingLine.TotalNw` | Σ `TotalPalletNw` | recalc on sub-line change |
| `PackingLine.TotalGw` | Σ `TotalPalletGw` | recalc on sub-line change |
| `PackingLine.TotalMeas` | Σ `TotalPalletMeas` | recalc on sub-line change |
| Carton numbering | sequential across sub-lines in `SortOrder` order | assigned on Submit |

---

## ShipmentNo Generation Strategy

Format: `GH{YY}-{NNNN}` (e.g. GH26-0029)

- Backend generates on `CreateShipment`
- Use a DB sequence or MAX(Id)+1 scoped to current year
- Stored as-is; not recalculated after creation

---

## Partial Shipment Support

- Multiple `Shipments` may reference the same `BcSalesOrderNo`
- Each Shipment has its own PackingLines linked to specific BC Line Nos
- BC push posts each Shipment independently

---

## Index Summary

| Table | Index | Columns | Purpose |
|-------|-------|---------|---------|
| Suppliers | IX_Suppliers_IsApproved | IsApproved | admin pending list (companies) |
| Suppliers | UQ_Suppliers_TaxId | TaxId | registration de-dup |
| Suppliers | UQ_Suppliers_Code | Code | BC vendor mapping |
| AspNetUsers | IX_AppUser_SupplierId | SupplierId | list users in a supplier |
| AspNetUsers | IX_AppUser_IsApproved | IsApproved | admin pending list (users) |
| Shipments | IX_Shipments_SupplierId | SupplierId | supplier's own list |
| Shipments | IX_Shipments_BcSalesOrderNo | BcSalesOrderNo | partial shipment lookup |
| Shipments | IX_Shipments_Status | Status | admin filter by status |
| PackingLines | IX_PackingLines_ShipmentId | ShipmentId | load lines for shipment |
| PackingSubLines | IX_PackingSubLines_PackingLineId | PackingLineId | load pallets for line |
| ExchangeRates | IX_ExchangeRates_Code_Period | CurrencyCode, PeriodStart | upsert + latest rate query |
