# GHP — Development Todo Tasks / 開發任務清單

> Status tags: `[ ]` todo · `[x]` done · `[-]` blocked  
> Reference specs: `database-design.md`, `order-structure-plan.md`, `tech-skeleton.md`, `project-brief.md`

---

## Phase 1 — Backend Scaffold / 後端骨架

- [ ] **P1-1** Create solution `GHP.sln` with 4 projects: `GHP.Domain`, `GHP.Application`, `GHP.Persistence`, `GHP.Api`
- [ ] **P1-2** Add project references (Api → Application → Domain ← Persistence)
- [ ] **P1-3** Add NuGet packages:
  - `Microsoft.AspNetCore.Identity.EntityFrameworkCore`
  - `Microsoft.EntityFrameworkCore.Sqlite` (dev)
  - `Microsoft.EntityFrameworkCore.SqlServer` (prod)
  - `MediatR`
  - `Microsoft.AspNetCore.Authentication.JwtBearer`
- [ ] **P1-4** Create domain entities: `Supplier`, `AppUser`, `Shipment`, `PackingLine`, `PackingSubLine`, `ExchangeRate` (see `database-design.md`)
  - `Supplier` 1:N `AppUser` (a company has many users)
  - `Supplier` 1:N `Shipment`; `Shipment.CreatedBy` → `AppUser`
- [ ] **P1-5** Create enums: `SupplierRole`, `TransportMode`, `ShipmentStatus`, `ShippingUom`, `PackingUom`
- [ ] **P1-6** Create `AppDbContext` with all entity configs, indexes, cascade deletes
- [ ] **P1-7** Add initial EF Core migration, verify SQLite schema matches `database-design.md`
- [ ] **P1-8** Configure DI in `Program.cs`: DbContext, Identity, MediatR, JWT Bearer

---

## Phase 2 — Frontend Scaffold / 前端骨架

- [ ] **P2-1** `npm create vite@latest ghp-ui -- --template react-ts`
- [ ] **P2-2** Install deps: `tailwindcss`, `shadcn/ui`, `react-router-dom`, `@tanstack/react-query`, `react-hook-form`, `zod`, `axios`
- [ ] **P2-3** Configure Tailwind + shadcn init
- [ ] **P2-4** Set up React Router with placeholder pages: `Login`, `Register`, `Dashboard`, `ShipmentList`, `ShipmentForm`, `AdminPanel`
- [ ] **P2-5** Create `src/lib/api.ts` — axios instance with JWT interceptor
- [ ] **P2-6** Create `src/i18n/labels.ts` — bilingual label definitions `{ zh, en }` for all UI strings
- [ ] **P2-7** Create shared layout: sidebar nav + top bar (match GHP portal design: dark navy `#1B2B3A` sidebar, gold accent `#C17F24`)

---

## Phase 3 — Auth Flow / 驗證流程

- [ ] **P3-1** `POST /api/auth/register` — two-layer registration:
  - Lookup `Supplier` by `TaxId`
  - If not found → create Supplier (IsApproved=false) + AppUser as Owner (IsApproved=false)
  - If found → create AppUser as Member of existing Supplier (IsApproved=false)
  - Reject if a user with the same Email already exists in that Supplier
- [ ] **P3-2** `POST /api/auth/login` — validate credentials + `AppUser.IsApproved` AND `Supplier.IsApproved`, return JWT with `{ userId, supplierId, supplierRole, isAdmin }`
- [ ] **P3-3** `GET /api/auth/me` — return current user + supplier profile
- [ ] **P3-4** Frontend: Register page — fields:
  - Company section: CompanyName, TaxId (used for supplier de-dup)
  - User section: ContactName, Email, Username, Password, Phone
  - UI hint: if TaxId matches an existing supplier, show "You will be added to {CompanyName}, pending approval"
- [ ] **P3-5** Frontend: Login page
- [ ] **P3-6** Frontend: "Pending activation" notice shown after register (clarify whether company or user is pending)
- [ ] **P3-7** Frontend: Forgot Password page (send reset link)
- [ ] **P3-8** Frontend: Reset Password page (new password + strength indicator)
- [ ] **P3-9** API: `POST /api/auth/forgot-password` — send reset email
- [ ] **P3-10** API: `POST /api/auth/reset-password` — validate token + set new password

---

## Phase 4 — Admin Panel / 管理員後台

- [ ] **P4-1** `GET /api/admin/suppliers` — list all suppliers with status + user count
- [ ] **P4-2** `PUT /api/admin/suppliers/{id}/approve` — set `Supplier.IsApproved=true`, optionally set BC `Code`
- [ ] **P4-3** `PUT /api/admin/suppliers/{id}/deactivate` — set `Supplier.IsApproved=false`
- [ ] **P4-4** `GET /api/admin/users` — list all users (filterable by SupplierId)
- [ ] **P4-5** `PUT /api/admin/users/{id}/activate` — set AppUser `IsApproved=true`
- [ ] **P4-6** `PUT /api/admin/users/{id}/deactivate` — set AppUser `IsApproved=false`
- [ ] **P4-7** `PUT /api/admin/users/{id}/role` — toggle SupplierRole (Owner / Member)
- [ ] **P4-8** Frontend: Admin Supplier list (Company, TaxId, BC Code, # Users, Registered, Status, Actions)
- [ ] **P4-9** Frontend: Supplier detail page — header + nested user table (approve/deactivate/role per user)
- [ ] **P4-10** Frontend: Activate / Deactivate buttons with confirmation dialog

---

## Phase 4b — Profile & Settings / 帳號設定

> Profile is split: **company-level** fields live on Supplier (editable by Owner), **user-level** fields live on AppUser (editable by each user).

- [ ] **P4b-1** API: `GET /api/profile` — return current AppUser + their Supplier
- [ ] **P4b-2** API: `PUT /api/profile/user` — update user fields (ContactName, Phone, Email)
- [ ] **P4b-3** API: `PUT /api/profile/supplier` — update Supplier fields (CompanyName, TaxId, Address, BankName, BankAccount); **Owner role only**
- [ ] **P4b-4** API: `PUT /api/profile/password` — change own password (CurrentPassword + NewPassword)
- [ ] **P4b-5** API: `GET /api/profile/team` — list other users in the same Supplier (visible to all members)
- [ ] **P4b-6** Frontend: Profile page — 4 tabs: Company / My Account / Team / Notifications
  - Company tab: CompanyName, TaxId, Address, BankName, BankAccount (read-only for Members, editable for Owner)
  - My Account tab: ContactName, Email, Phone, change password
  - Team tab: list of users in same supplier (Owner can see role)
  - Notifications: toggle newPO / statusChange / confirmed + email/browser delivery method
- [ ] **P4b-7** API: `GET/PUT /api/profile/notifications` — per-user notification preferences

---

## Phase 5 — Exchange Rate Crawler / 匯率爬蟲

- [ ] **P5-1** Implement `ExchangeRateCrawler : BackgroundService`
  - Trigger daily at 08:00 Taiwan time
  - GET `https://portal.sw.nat.gov.tw/APGQ/GC331!downLoad?formBean.downLoadFile=CURRENT_JSON`
  - Deserialize → upsert `ExchangeRate` by `(CurrencyCode, PeriodStart)`
- [ ] **P5-2** `GET /api/exchange-rates` — return latest rates (for BC to query)
- [ ] **P5-3** `GET /api/exchange-rates/history` — paginated history
- [ ] **P5-4** `POST /api/exchange-rates/refresh` — admin manual trigger

---

## Phase 6 — BC Integration: Order Pull / BC 訂單拉取

- [ ] **P6-1** Implement `IBcService` interface in Domain
- [ ] **P6-2** Implement `BcService` in Persistence (OData v4 HTTP client, OAuth2 client credentials)
  - ⚠️ Blocked: BC endpoint URL + auth details TBD by BC owner
- [ ] **P6-3** `GET /api/bc/orders` — fetch supplier's open Sales Orders from BC
  - Returns: `{ orderNo, lineNo, itemNo, description, orderedQty, shipToAddress, billToAddress }`
- [ ] **P6-4** Frontend: Order selection screen — list BC orders, supplier picks one to create shipment

---

## Phase 7 — Domain Entities & DB / 實體與資料庫

> Entities already defined in P1 — this phase wires up CRUD handlers.

- [ ] **P7-1** `IShipmentRepository` interface + EF Core implementation
- [ ] **P7-2** `ShipmentNo` auto-generation service (`GH{YY}-{NNNN}`)
- [ ] **P7-3** `CreateShipmentCommand` + handler (creates Draft shipment from BC order)
- [ ] **P7-4** `UpdateShipmentCommand` + handler (update header fields)
- [ ] **P7-5** `GetShipmentsQuery` + handler — scope by `SupplierId` for supplier users (all users in same Supplier see the same list), all shipments for admin
- [ ] **P7-6** `GetShipmentByIdQuery` + handler (full detail with lines + sub-lines); authorize by `Shipment.SupplierId == currentUser.SupplierId` or admin

---

## Phase 8 — Shipment Form: Header + Address / 表單：表頭與地址

- [ ] **P8-1** API: `POST /api/shipments` — create draft
- [ ] **P8-2** API: `PUT /api/shipments/{id}` — update draft header
- [ ] **P8-3** Frontend: Shipment form — Section 1 (Header)
  - ShipmentNo (read-only), BC Sales Order No., Invoice Date
  - Transport Mode selector (AIR / SEA / TRUCK) — conditionally shows Vessel/Flight fields
  - On Board Date, ETA, Port of Departure/Destination, MAWB/B/L No.
- [ ] **P8-4** Frontend: Shipment form — Section 2 (Ship To / Bill To)
  - Two address blocks, pre-filled from BC order pull, editable
- [ ] **P8-5** Frontend: Shipment form — Section 3 (Main Mark 嘜頭)
  - Mark Content textarea, Buyer PO#, Made In

---

## Phase 9 — Packing Lines Table / 品項明細

- [ ] **P9-1** API: `POST /api/shipments/{id}/lines` — add packing line
- [ ] **P9-2** API: `PUT /api/shipments/{id}/lines/{lineId}` — update
- [ ] **P9-3** API: `DELETE /api/shipments/{id}/lines/{lineId}` — delete
- [ ] **P9-4** API: `POST /api/shipments/{id}/lines/reorder` — update SortOrder
- [ ] **P9-5** Frontend: Section 4 — Packing lines table
  - Columns: Item No., Description, Container No., Shipping UOM/Qty, Packing UOM/Qty, NW/UOM, Carton From/To (read-only), Total NW/GW/Meas
  - Add / Delete row actions

---

## Phase 10 — Packing Sub-Lines (Pallets) / 棧板明細

- [ ] **P10-1** API: `POST /api/shipments/{id}/lines/{lineId}/sublines`
- [ ] **P10-2** API: `PUT /api/shipments/{id}/lines/{lineId}/sublines/{subId}`
- [ ] **P10-3** API: `DELETE /api/shipments/{id}/lines/{lineId}/sublines/{subId}`
- [ ] **P10-4** Backend: Auto-calculation service
  - Recalculate `PackingSubLine` totals on save
  - Recalculate `PackingLine` carton ranges + totals after any sub-line change
  - Assign sequential carton numbers across sub-lines on Submit
- [ ] **P10-5** Frontend: Expandable pallet detail table per packing line
  - Columns: Pallet No., Carton From/To, Carton Qty, Item Qty/CTN, NW/GW per CTN, Meas/CTN, Pallet H/W/L, totals
  - All calculated fields shown as read-only, update on user input

---

## Phase 11 — Submit & BC Push / 提交與回寫

- [ ] **P11-1** `POST /api/shipments/{id}/submit` — validate + status Draft → Submitted, assign carton numbers
- [ ] **P11-2** `POST /api/bc/shipments/{id}/push` — push packing data to BC (Post Shipment)
  - ⚠️ Blocked: BC endpoint details TBD
- [ ] **P11-3** Frontend: Submit button with validation summary
- [ ] **P11-4** Frontend: BC Sync status indicator on shipment detail

---

## Phase 12 — Print / Packing List PDF / 列印

- [ ] **P12-1** `GET /api/shipments/{id}/print` — return print-ready JSON
- [ ] **P12-2** Frontend: `/shipments/:id/print` route — CSS print stylesheet
  - Header: GrandHall logo, ShipmentNo, Invoice Date
  - Ship To / Bill To blocks
  - Main Mark block
  - Packing Lines table
  - Packing Sub-Lines (pallet) table
  - Totals footer
- [ ] **P12-3** Test browser print → PDF on Chrome / Edge

---

## Phase 13 — SQL Server Migration + Deployment / 正式環境

- [ ] **P13-1** Add SQL Server EF Core provider, connection string config via env vars
- [ ] **P13-2** Run migrations against SQL Server, verify schema
- [ ] **P13-3** Configure production JWT secret + BC OAuth2 credentials via Azure Key Vault / env vars
- [ ] **P13-4** Docker Compose or Azure App Service deployment plan

---

## Blocked / Pending External Input

| Item | Waiting on |
|------|-----------|
| BC endpoint URL | BC system owner |
| BC OData version (v4 / Web Services) | BC system owner |
| BC OAuth2 client credentials | BC system owner |
| BC Sales Order field mappings | BC system owner |
| Exchange rate gov site confirmed URL | Test crawl |
