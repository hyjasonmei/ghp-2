# GHP — Technical Skeleton / 技術骨架

---

## Tech Stack / 技術棧

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite + TypeScript |
| UI Components | shadcn/ui + Tailwind CSS v4 |
| State / Data | TanStack Query (React Query) |
| Routing | React Router v7 |
| Forms | React Hook Form + Zod |
| Backend | .NET 10 Minimal API |
| ORM | EF Core 10 |
| Auth | ASP.NET Core Identity + JWT Bearer |
| DB (demo) | SQLite |
| DB (production) | SQL Server / Azure SQL |
| Print | Browser native print + CSS print stylesheet |
| BC Integration | D365 BC OData v4 / Web Services (TBD) |
| BC Auth | OAuth 2.0 client credentials (TBD) |
| Exchange Rate Crawler | .NET BackgroundService (hosted service) |
| CQRS / Mediator | MediatR |
| Architecture | Clean Architecture (4-layer) |

---

## Repository Layout / 專案目錄結構

```
ghp/
├── ghp-ui/                  # React SPA
│   ├── src/
│   │   ├── app/             # App shell, router, providers
│   │   ├── features/
│   │   │   ├── auth/        # Login, Register pages
│   │   │   ├── shipment/    # Shipment form, history, print view
│   │   │   └── admin/       # Admin dashboard, user management
│   │   ├── components/      # Shared UI components
│   │   ├── lib/             # API client, utils
│   │   └── i18n/            # Bilingual label definitions (zh/en)
│   ├── public/
│   ├── index.html
│   └── vite.config.ts
│
├── ghp-svc/                         # .NET 10 — Clean Architecture
│   ├── GHP.Domain/                  # Domain layer (no dependencies)
│   │   ├── Entities/                # Supplier, AppUser, Shipment, PackingLine, PackingSubLine, ExchangeRate
│   │   ├── DTOs/                    # Shared request/response records
│   │   ├── Interfaces/              # IRepository<T>, IBcService, etc.
│   │   └── Constants/               # Enums (SupplierRole, TransportMode, ShipmentStatus, ...) 
│   │
│   ├── GHP.Application/             # Application layer
│   │   ├── Auth/
│   │   │   ├── Commands/            # RegisterCommand, LoginCommand
│   │   │   └── Handlers/            # RegisterHandler, LoginHandler
│   │   ├── Shipments/
│   │   │   ├── Commands/            # CreateShipmentCommand, SubmitCommand
│   │   │   ├── Queries/             # GetShipmentsQuery, GetByIdQuery
│   │   │   └── Handlers/
│   │   ├── Admin/
│   │   │   ├── Commands/            # ActivateUserCommand
│   │   │   ├── Queries/             # GetUsersQuery
│   │   │   └── Handlers/
│   │   └── ExchangeRates/
│   │       ├── Queries/             # GetRatesQuery
│   │       └── Handlers/
│   │
│   ├── GHP.Persistence/             # Persistence layer
│   │   ├── DbContext/               # AppDbContext (EF Core)
│   │   ├── Migrations/              # EF Core migrations
│   │   ├── Repositories/            # Concrete IRepository implementations
│   │   └── Services/
│   │       ├── BcService.cs         # D365 BC API client
│   │       └── ExchangeRateCrawler.cs # BackgroundService
│   │
│   ├── GHP.Api/                     # API layer (entry point)
│   │   ├── Endpoints/               # Minimal API endpoint groups
│   │   │   ├── AuthEndpoints.cs     # → sends MediatR commands
│   │   │   ├── ShipmentEndpoints.cs
│   │   │   ├── AdminEndpoints.cs
│   │   │   └── ExchangeRateEndpoints.cs
│   │   └── Program.cs               # DI wiring, MediatR registration
│   │
│   └── GHP.sln
│
└── openspec/                # Project specs & docs
    ├── project-brief.md
    └── tech-skeleton.md
```

---

## Layer Architecture / 分層架構

```
┌─────────────────────────────────────┐
│           GHP.Api                   │  ← Minimal API endpoints
│   (receives HTTP, sends MediatR)    │     MediatR registration
└──────────────┬──────────────────────┘
               │ depends on
┌──────────────▼──────────────────────┐
│        GHP.Application              │  ← Commands / Queries / Handlers
│   (business logic, MediatR handlers)│     no EF Core, no HTTP
└──────────────┬──────────────────────┘
               │ depends on (interfaces only)
┌──────────────▼──────────────────────┐
│          GHP.Domain                 │  ← Entities, DTOs, Interfaces
│   (zero dependencies)               │     Constants, Enums
└──────────────▲──────────────────────┘
               │ implements interfaces
┌──────────────┴──────────────────────┐
│        GHP.Persistence              │  ← EF Core DbContext, Repositories
│   (depends on Domain + Application) │     BcService, ExchangeRateCrawler
└─────────────────────────────────────┘
```

**Request flow / 請求流程：**
```
HTTP Request
  → GHP.Api Endpoint
  → MediatR.Send(Command / Query)
  → GHP.Application Handler
  → IRepository / IBcService (interface)
  → GHP.Persistence (concrete impl)
  → EF Core / BC API / SQLite
  → Response DTO back up the chain
```

---

## API Design (Draft) / API 草稿

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Supplier self-registration |
| POST | `/api/auth/login` | Login → returns JWT |
| GET  | `/api/auth/me` | Current user profile |

### Shipments / 出貨單
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/shipments` | List own shipments (supplier) / all (admin) |
| POST | `/api/shipments` | Submit new shipment form |
| GET  | `/api/shipments/{id}` | Get single shipment |
| PUT  | `/api/shipments/{id}` | Update draft shipment |
| GET  | `/api/shipments/{id}/print` | Print-ready view data |

### Admin
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/admin/suppliers` | List all suppliers (companies) with status + user count |
| PUT  | `/api/admin/suppliers/{id}/approve` | Approve supplier (set BC vendor Code) |
| PUT  | `/api/admin/suppliers/{id}/deactivate` | Deactivate supplier |
| GET  | `/api/admin/users` | List all users (filterable by `?supplierId=`) |
| PUT  | `/api/admin/users/{id}/activate` | Activate individual user |
| PUT  | `/api/admin/users/{id}/deactivate` | Deactivate individual user |
| PUT  | `/api/admin/users/{id}/role` | Change SupplierRole (Owner / Member) |

### Exchange Rate / 匯率
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/exchange-rates` | Get latest rates (for BC to query) |
| GET  | `/api/exchange-rates/history` | Rate history |
| POST | `/api/exchange-rates/refresh` | Manually trigger crawl (admin) |

### BC Proxy / BC 橋接
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/bc/orders` | Fetch supplier's open orders from BC |
| POST | `/api/bc/shipments/{id}/push` | Push packing data back to BC |

---

## Data Models (Draft) / 資料模型草稿

> Two-layer model: **Supplier (company)** owns shipments; **AppUser (individual)** owns credentials. One Supplier may have many AppUsers. See `database-design.md` for the full schema.

```csharp
// Supplier (company entity — BC vendor)
Supplier
{
    int     Id
    string? Code              // BC vendor code
    string  CompanyName       // 公司名稱
    string? TaxId             // 統一編號 (UNIQUE — registration de-dup)
    string? Address
    string? Phone
    string? BankName
    string? BankAccount
    bool    IsApproved        // admin must approve company before its users can log in
    DateTime RegisteredAt
    ICollection<AppUser>  Users
    ICollection<Shipment> Shipments
}

// AppUser (individual user, ASP.NET Identity extended)
AppUser : IdentityUser
{
    int?    SupplierId        // FK → Supplier (null only for admin users)
    string  ContactName       // 聯絡人姓名
    string? Phone             // 個人聯絡電話
    SupplierRole SupplierRole // Owner | Member (within the supplier)
    bool    IsApproved        // admin / Owner must activate
    bool    IsAdmin           // system admin flag
    DateTime RegisteredAt
}

// Shipment (header only — see order-structure-plan.md for full structure)
Shipment
{
    int      Id
    string   ShipmentNo       // auto-generated GH{YY}-{NNNN}
    int      SupplierId       // FK → Supplier (the company)
    string   CreatedBy        // FK → AppUser (who keyed it in)
    ShipmentStatus Status     // Draft | Submitted | Confirmed | Posted
    DateTime CreatedAt
    // ... see order-structure-plan.md for transport / address / mark fields
}
```

---

## Auth Flow / 驗證流程

```
First user from a new company registers
    → User submits CompanyName + TaxId + personal info + password
    → Backend looks up Supplier by TaxId
        ├─ NOT FOUND → create new Supplier (IsApproved=false)
        │              + create AppUser as Owner (IsApproved=false, SupplierId set)
        │              → Admin must approve BOTH the Supplier and the Owner user
        └─ FOUND     → create AppUser as Member (IsApproved=false, SupplierId=existing)
                       → Admin (or the Supplier's Owner) approves the new user

Login
    → Validate credentials
    → Reject if AppUser.IsApproved = false OR Supplier.IsApproved = false
    → Issue JWT with { userId, supplierId, supplierRole, isAdmin }
```

**Why two-layer:** Many companies have one user for shipping operations and another for finance. They share the same vendor record in BC, the same tax ID, and the same shipment list — but log in with separate credentials.

---

## Bilingual Strategy / 雙語策略

- All UI labels defined in `src/i18n/labels.ts` as `{ zh: string; en: string }` objects
- Each label rendered as: **中文 / English** on the same line or stacked
- No runtime locale switching required — both languages always visible

---

## Phase Plan / 開發階段

| Phase | Deliverable |
|-------|-------------|
| P1 | Scaffold ghp-svc (.NET 10 + EF Core + SQLite + Auth) |
| P2 | Scaffold ghp-ui (Vite + Tailwind + shadcn + Router) |
| P3 | Auth flow: register, pending activation, login |
| P4 | Admin panel: user activation |
| P5 | Exchange rate crawler (BackgroundService + gov site scraper) |
| P6 | BC integration: pull orders + push shipment data |
| P7 | Shipment form (once fields confirmed by GrandHall) |
| P8 | Print / shipping order view |
| P9 | SQL Server migration + deployment |

---

## BC Integration Notes / BC 整合備註

```
Exchange Rate Flow:
  BackgroundService (scheduled) 
    → crawl government website
    → upsert rates into GHP DB
    → BC calls GET /api/exchange-rates on demand

Order Pull Flow:
  Supplier logs in
    → ghp-ui calls GET /api/bc/orders
    → ghp-svc authenticates with BC (OAuth2 client credentials)
    → ghp-svc calls BC OData API → returns orders
    → supplier selects order, fills packing form

Push Flow:
  Supplier submits form
    → POST /api/shipments (saved in GHP DB)
    → ghp-svc calls BC API to write back packing/shipment data
    → status updated in GHP
```

**Confirmed / 已確認：**
- BC 訂單類型：Purchase Order (PO)（可能）
- 匯率爬取頻率：每日一次（daily）
- 匯率來源：財政部關務署 https://portal.sw.nat.gov.tw/APGQ/GC331!downLoad?formBean.downLoadFile=CURRENT_JSON

**Pending / 待確認：**
- BC endpoint URL（由 BC 負責人提供）
- BC 連接方式 OData v4 / Web Services（由 BC 負責人提供）
- BC 驗證方式（由 BC 負責人提供）

---

## Exchange Rate JSON Schema / 匯率 JSON 結構

來源：財政部關務署匯率查詢（每日更新，30 種幣別）

```json
{
  "start": "20260501",      // 生效起始日 YYYYMMDD
  "end":   "20260510",      // 生效結束日 YYYYMMDD
  "items": [
    {
      "code":      "USD",   // ISO 4217 幣別代碼
      "buyValue":  "31.455", // 買入匯率（對 TWD）
      "sellValue": "31.555"  // 賣出匯率（對 TWD）
    }
    // ... 共 30 種幣別
  ]
}
```

### EF Core Entity (draft)
```csharp
ExchangeRate
{
    int      Id
    string   CurrencyCode   // e.g. "USD"
    decimal  BuyValue
    decimal  SellValue
    DateOnly PeriodStart    // from "start"
    DateOnly PeriodEnd      // from "end"
    DateTime FetchedAt      // when crawler ran
}
```

### Crawler Strategy
- `BackgroundService` triggers daily (e.g. 08:00 台灣時間)
- GET the JSON URL → deserialize → upsert by `CurrencyCode + PeriodStart`
- GHP exposes `GET /api/exchange-rates?date=YYYYMMDD` for BC to query
