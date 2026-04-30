# GHP — Order / Shipment Data Structure Plan
# GHP — 訂單/出貨單資料結構規劃

> Source: `refs/PO_structure.md`, `refs/GH26-0029inv.xlsx`, `refs/GH_Packing List.xlsx`  
> Fills in the **"packing fields TBD"** gap in `tech-skeleton.md`

---

## Entity Hierarchy / 實體層級

```
Supplier (供應商 / 公司)     ← 1     (BC vendor; one per company)
  ├── AppUser                ← many  (個別使用者帳號，同公司可有多人)
  └── Shipment (出貨單頭)    ← many
        └── PackingLine (品項明細) ← many  (linked to BC Sales Order Line)
              └── PackingSubLine (棧板明細) ← many per PackingLine
```

**Two-layer note:** Shipments are owned by the **Supplier** (the company), not by an individual user. `Shipment.SupplierId` → Supplier; `Shipment.CreatedBy` → AppUser records who keyed the data in. See `database-design.md` for the full Supplier / AppUser schema.

---

## Domain Entities / 領域實體

### Shipment (出貨單頭)

```csharp
Shipment
{
    int      Id
    string   ShipmentNo       // auto-generated, e.g. GH26-0029
    int      SupplierId       // FK → Supplier (the company)
    string   CreatedBy        // FK → AppUser (which user keyed it in)

    // BC Link
    string   BcSalesOrderNo   // 對應 BC 銷售訂單號

    // Invoice / Dates
    DateOnly InvoiceDate

    // Transport
    TransportMode TransportMode  // AIR | SEA | TRUCK
    string?  VesselName
    string?  FlightNo            // e.g. EY899
    DateOnly? OnBoardDate
    DateOnly? Eta
    string?  PortOfDeparture
    string?  PortOfDestination
    string?  MawbOrBlNo          // MAWB (air) or B/L (sea) number

    // Ship To (overridable from BC)
    string   ShipToCompany
    string   ShipToAddress
    string?  ShipToPhone
    string?  ShipToContact
    string?  ShipToVatNo

    // Bill To (overridable from BC)
    string   BillToCompany
    string   BillToAddress
    string?  BillToPhone
    string?  BillToContact
    string?  BillToVatNo

    // Main Mark (嘜頭)
    string?  MarkContent         // multi-line label text
    string?  BuyerPoNo           // Buyer PO#
    string?  MadeIn              // Country of origin
    // C/NO. range is auto-calculated from PackingLine/SubLine

    // Status & Sync
    ShipmentStatus Status        // Draft | Submitted | Confirmed | Posted
    bool     BcSynced            // written back to BC?
    DateTime? BcSyncedAt

    DateTime CreatedAt
    DateTime UpdatedAt

    Supplier Supplier              // navigation
    ICollection<PackingLine> PackingLines
}
```

```csharp
enum TransportMode { AIR, SEA, TRUCK }
enum ShipmentStatus { Draft, Submitted, Confirmed, Posted }
```

---

### PackingLine (品項明細)

```csharp
PackingLine
{
    int      Id
    int      ShipmentId          // FK → Shipment

    // BC reference
    string   BcOrderLineNo       // BC Sales Order Line No.
    string   ItemNo              // product code
    string   Description         // product name

    string?  ContainerNo

    // Shipping UOM
    ShippingUom ShippingUom      // PAL | CTN | PCS
    decimal  ShippingQty

    // Packing UOM
    PackingUom PackingUom        // CTN | PCS
    decimal  QtyPerPackingUom    // items per carton

    // Weight (auto-summed from sub-lines; editable if no sub-lines)
    decimal? PackingNwPerUom     // net weight per carton (KGS)
    decimal  TotalNw             // calculated: sum of sub-line totals
    decimal  TotalGw

    // Carton range (auto-calculated across sub-lines)
    int      CartonFrom
    int      CartonTo

    // Measurement
    decimal  TotalMeas           // cubic feet

    DateTime CreatedAt
    DateTime UpdatedAt

    ICollection<PackingSubLine> PackingSubLines
}
```

```csharp
enum ShippingUom { PAL, CTN, PCS }
enum PackingUom  { CTN, PCS }
```

---

### PackingSubLine (棧板明細)

```csharp
PackingSubLine
{
    int      Id
    int      PackingLineId       // FK → PackingLine

    string   PalletNo            // PAL01, PAL02, ...
    int      CartonFrom          // carton number start
    int      CartonTo            // carton number end (auto from qty)
    int      CartonQty           // number of cartons on this pallet

    int      ItemQtyPerCarton    // units per box

    // Weight per carton
    decimal  NwPerCarton         // KGS
    decimal  GwPerCarton         // KGS

    // Measurement per carton
    decimal  MeasPerCarton       // CUFT

    // Pallet dimensions (CM)
    decimal? PalletHeight
    decimal? PalletWidth
    decimal? PalletLength

    // Pallet totals (calculated)
    decimal  TotalPalletNw       // = NwPerCarton × CartonQty
    decimal  TotalPalletGw       // = GwPerCarton × CartonQty
    decimal  TotalPalletMeas     // = MeasPerCarton × CartonQty

    DateTime CreatedAt
    DateTime UpdatedAt
}
```

---

## Auto-Calculation Rules / 自動計算規則

| Field | Rule |
|-------|------|
| `PackingSubLine.CartonTo` | `CartonFrom + CartonQty - 1` |
| `PackingSubLine.TotalPalletNw` | `NwPerCarton × CartonQty` |
| `PackingSubLine.TotalPalletGw` | `GwPerCarton × CartonQty` |
| `PackingSubLine.TotalPalletMeas` | `MeasPerCarton × CartonQty` |
| `PackingLine.CartonFrom` | Min `CartonFrom` across sub-lines |
| `PackingLine.CartonTo` | Max `CartonTo` across sub-lines |
| `PackingLine.TotalNw` | Sum of `TotalPalletNw` across sub-lines |
| `PackingLine.TotalGw` | Sum of `TotalPalletGw` across sub-lines |
| `PackingLine.TotalMeas` | Sum of `TotalPalletMeas` across sub-lines |
| `Shipment` C/NO. range | Min/Max carton numbers across all PackingLines |
| Carton numbering | Sequential across sub-lines in line order; backend assigns on submit |

---

## Updated Shipment API / 更新後 API

### Shipments
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/shipments` | List shipments (own / all for admin) |
| POST | `/api/shipments` | Create new draft shipment |
| GET  | `/api/shipments/{id}` | Get shipment with lines & sub-lines |
| PUT  | `/api/shipments/{id}` | Update draft shipment header |
| POST | `/api/shipments/{id}/submit` | Submit (Draft → Submitted) |
| GET  | `/api/shipments/{id}/print` | Print-ready data |

### Packing Lines
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/shipments/{id}/lines` | Add packing line |
| PUT  | `/api/shipments/{id}/lines/{lineId}` | Update packing line |
| DELETE | `/api/shipments/{id}/lines/{lineId}` | Delete packing line |

### Packing Sub-Lines
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/shipments/{id}/lines/{lineId}/sublines` | Add sub-line (pallet) |
| PUT  | `/api/shipments/{id}/lines/{lineId}/sublines/{subId}` | Update sub-line |
| DELETE | `/api/shipments/{id}/lines/{lineId}/sublines/{subId}` | Delete sub-line |

---

## Frontend Form Structure / 前端表單結構

```
ShipmentForm
├── Section 1: Header (出貨單頭)
│   ├── BC Sales Order No. (read-only from BC pull)
│   ├── Invoice Date
│   ├── Transport Mode (AIR / SEA / TRUCK)
│   ├── Vessel/Flight + On Board Date + ETA
│   ├── MAWB / B/L No.
│   └── Port of Departure / Destination
│
├── Section 2: Ship To / Bill To (地址)
│   ├── Ship To block (pre-filled from BC, editable)
│   └── Bill To block (pre-filled from BC, editable)
│
├── Section 3: Main Mark (嘜頭)
│   ├── Mark Content (textarea)
│   ├── Buyer PO#
│   └── Made In
│
└── Section 4: Packing Lines (品項明細)
    └── [Repeating line rows]
        ├── Item No. / Description (from BC order line)
        ├── Container No.
        ├── Shipping UOM / Qty
        ├── Packing UOM / Qty per UOM
        ├── Weight fields (NW/GW)
        ├── Carton range (auto-calculated, read-only)
        ├── Measurement
        └── [Packing Sub-Lines — pallet detail table]
            └── Pallet No. | Carton From/To | Qty | NW | GW | Meas | Dimensions
```

---

## BC Integration Updates / BC 整合更新

### Order Pull (GET /api/bc/orders)
Returns per-supplier open Sales Orders with line items:
- Order No., Line No., Item No., Description, outstanding qty
- Ship To / Bill To addresses

### Push Shipment (POST /api/bc/shipments/{id}/push)
Writes back to BC:
- Shipment header (ShipmentNo, dates, transport, vessel/flight)
- Packing line quantities and weight/measurement totals
- Carton range per line

---

## Updated Phase Plan / 開發階段更新

| Phase | Deliverable |
|-------|-------------|
| P1 | Scaffold ghp-svc (.NET 10 + EF Core + SQLite + Auth) |
| P2 | Scaffold ghp-ui (Vite + Tailwind + shadcn + Router) |
| P3 | Auth flow: register, pending activation, login |
| P4 | Admin panel: user activation |
| P5 | Exchange rate crawler |
| P6 | BC: pull open orders |
| **P7** | **Domain entities: Shipment + PackingLine + PackingSubLine** |
| **P8** | **Shipment form: header + address sections** |
| **P9** | **Packing lines table + sub-line (pallet) detail** |
| **P10** | **Auto-calculation engine (carton ranges, weight totals)** |
| P11 | BC: push shipment data back |
| P12 | Print / Packing List PDF view |
| P13 | SQL Server migration + deployment |
