# GHP Frontend — Iteration 1 Design

**Date:** 2026-04-30
**Scope:** Scaffold `ghp-ui/` and build the **Shipment surface** (list + form + print) end-to-end against a **mock data layer**. All other pages are stubbed routes.
**Source specs:** `openspec/project-brief.md`, `openspec/tech-skeleton.md`, `openspec/database-design.md`, `openspec/order-structure-plan.md`, `openspec/todo-tasks.md`
**Print reference:** `refs/GH_Packing List.xlsx`
**Style reference:** `prototype/GHP Portal Standalone.html` (thumbnail SVG only — bundle is not parsable; we mirror the colors, not the rendered DOM)

---

## 1. Goals & non-goals

### Goals
- Stand up `ghp-ui/` with the locked tech stack from `tech-skeleton.md`.
- Deliver a **walkable Shipment workflow** entirely against mocks: list → BC order picker → draft form → submit → print.
- Establish reusable primitives (cards, status badge, sticky anchor nav, calculated-cell, accordion line, pallet sub-table) that other features will reuse.
- Land a **print view** that matches the layout of `refs/GH_Packing List.xlsx` so suppliers can preview the artifact they will produce.
- Keep the seam at the API layer: when the real backend lands, only `src/mocks/api.ts` swaps for `axios` calls — components are unchanged.

### Non-goals (this iteration)
- Real authentication, real backend, real BC integration.
- Admin pages content, Profile page content, Forgot/Reset password, notifications.
- Auto-save (explicit Save Draft button only).
- Mobile-optimized layout (tablet width and up is supported; phone is a later pass).
- Server-side rendering, offline mode, multi-tenant theming.

---

## 2. Tech stack (locked)

| Layer | Choice |
|---|---|
| Build | Vite |
| Framework | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui |
| Routing | React Router v7 |
| Data | TanStack Query (React Query) |
| Forms | React Hook Form + Zod |
| HTTP (later) | axios |

All locked by `openspec/tech-skeleton.md`.

---

## 3. Visual system

### Colors
| Token | Value | Use |
|---|---|---|
| `--ghp-navy-900` | `#1B2B3A` | Sidebar base |
| `--ghp-navy-950` | `#152333` | Sidebar hover/active background |
| `--ghp-gold-500` | `#C17F24` | Brand accent, primary CTA, active rail |
| `--ghp-surface` | `#F3F4F6` | Page background |
| `--ghp-card` | `#FFFFFF` | Card surface |
| `--ghp-border` | `#E5E7EB` | Subtle borders / row dividers |
| `--ghp-status-draft` | gray-500 | Draft badge |
| `--ghp-status-submitted` | amber-500 | Submitted badge |
| `--ghp-status-confirmed` | blue-500 | Confirmed badge |
| `--ghp-status-posted` | green-600 | Posted badge |
| `--ghp-error` | red-500 | Error states, BcSyncError |

### Typography
- System sans for chrome (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...`).
- **`tabular-nums` font-feature for every numeric table cell** (carton numbers, weights, dimensions, totals).
- Base 14px / 1.5 line-height. Headings 16/18/24px. Form labels 13px.
- 8px spacing grid throughout.

### Density & feel
Linear/Stripe-leaning rather than SAP-dense. Generous-but-disciplined whitespace; tables are compact (32px row height) but not cramped (40px in low-information surfaces). Corner radius: 8px on cards, 6px on inputs, 4px on badges/pills.

### Bilingual labels
**Slash-inline, single line:** `公司名稱 / Company Name`. Applied uniformly to all form labels, table headers, sidebar items. Helper text and validation errors are English-only (engineer-facing).

---

## 4. Layout

```
┌──────────┬────────────────────────────────────────────────────┐
│          │ Topbar  [Company name]               [User menu ▾] │
│ Sidebar  ├────────────────────────────────────────────────────┤
│          │                                                    │
│ Logo     │  Page content                                      │
│ ────     │  (max-width 1200px, centered with horizontal pad)  │
│ ▸ Dash   │                                                    │
│ ▸ Ship   │                                                    │
│ ▸ Profile│                                                    │
│          │                                                    │
└──────────┴────────────────────────────────────────────────────┘
```

- Sidebar: `#1B2B3A`, 240px wide, collapsible to 64px (icon-only). Active item has 4px gold left rail and `#152333` background.
- Topbar: white, 56px tall, bottom border `#E5E7EB`. Left: company name (the supplier the logged-in user belongs to). Right: user dropdown (logout placeholder).
- Sidebar items render `icon + 雙語 / Bilingual` inline.

### Nav items (mock supplier role)
- 儀表板 / Dashboard
- 出貨單 / Shipments
- 個人設定 / Profile

### Nav items (mock admin role)
Above + a section header `管理 / Admin` with:
- 供應商 / Suppliers
- 使用者 / Users

---

## 5. Mock data layer

### Architecture (services-first)
**Components never touch mocks directly.** All data access goes through `src/services/`. Services export TanStack Query hooks (`useShipments`, `useCreateShipment`, …); each hook's `queryFn`/`mutationFn` currently delegates to mock handlers in `src/mocks/api.ts`. When the real backend lands, the function bodies inside `src/services/*` swap from mock calls to `axios`/`fetch` — components are untouched.

- TanStack Query everywhere; every hook lives in `src/services/`.
- `src/mocks/api.ts` operates on `src/mocks/db.ts` — a singleton in-memory store seeded from `src/mocks/fixtures/`.
- Every mock handler simulates network with `await delay(200, 500)` (jittered).
- Mutations write to the store and call `queryClient.invalidateQueries`.
- All handlers are **typed** against the same DTOs that will be used against the real backend (defined in `src/services/types.ts`).

### File layout
```
src/
  services/
    types.ts          # Shared DTOs (ShipmentDto, PackingLineDto, ...)
    shipments.ts      # useShipments, useShipment, useCreateShipment, useUpdateShipment, useSubmitShipment
    bcOrders.ts       # useBcOrders
    auth.ts           # (later) useLogin, useRegister, useCurrentUser
    profile.ts        # (later) useProfile, useUpdateProfile, useTeam
    admin.ts          # (later) useSuppliers, useUsers, role + approval mutations
  mocks/
    api.ts            # mock handlers (called by services)
    db.ts             # in-memory store + seed
    fixtures/
      suppliers.ts
      users.ts
      shipments.ts    # 6 shipments across all statuses
      bcOrders.ts     # 3 open BC orders
      exchangeRates.ts
```

**Hard rule:** components import from `@/services/*` only. Importing from `@/mocks/*` in feature code is a layering violation; the only allowed importer of mocks is `src/services/*` itself.

### Seed data

| Entity | Count | Notes |
|---|---|---|
| Supplier | 1 | "AMTROL Test Co.", TaxId, BC Code |
| AppUser | 2 | one Owner + one Member of the Supplier; one mock Admin user |
| Shipment | 6 | 2 Draft, 1 Submitted, 1 Confirmed, 1 Posted, 1 with BcSyncError |
| PackingLine | ~3 per shipment average | |
| PackingSubLine | 2-4 per line | with realistic carton numbering |
| BC Sales Orders (open) | 3 | one matches the spec's `GH26-0029` reference shipment, two new |
| ExchangeRate | 6 currencies | USD/EUR/JPY/CNY/HKD/GBP for the current period |

The "GH26-0029" shipment seed mirrors the data from `refs/GH_Packing List.xlsx` so the print view has a known good output for visual QA.

### Swap to real backend
When the real API arrives:
1. Replace mock-handler calls inside `src/services/*` with real `axios`/`fetch` calls. **The components never import mocks directly — they only import from `services/`** — so the swap is fully contained in this folder.
2. Delete `src/mocks/`.
3. Components do not change.

---

## 6. Pages

### Built deeply (this iteration)

#### 6.1 Shipments list (`/shipments`)
- Table with columns: Shipment No., BC Order No., Invoice Date, Transport, Status (badge), Updated At, actions (`Open` opens form in mode dictated by status, `Print` opens print view in new tab).
- Top bar: search input (filter by Shipment No. or BC Order No.), status filter chips (All / Draft / Submitted / Confirmed / Posted), `+ 新增出貨單 / + New Shipment` CTA (gold).
- Empty state when no shipments yet: illustration + "建立第一張出貨單 / Create your first shipment" CTA.
- Click row → `/shipments/:id` (form opens in Draft or read-only mode based on status).

#### 6.2 BC Orders modal picker (triggered by `+ New Shipment`)
- Modal opens; queries `useBcOrders()` **only at this moment** (respects BC API rate-limit).
- Lists open BC Sales Orders: Order No., Item count, Total qty, Ship-To company, "Create Shipment" action per row.
- Loading state with skeleton rows; error state with "Try again" button.
- Selecting an order → `useCreateShipment(bcOrderNo)` mutation → store creates Draft Shipment with header pre-filled (BC Order No, Ship-To, Bill-To copied from BC) → navigate to `/shipments/:newId`.
- Modal close on backdrop click only confirmed if no selection in flight.

#### 6.3 ShipmentForm — Draft mode (`/shipments/:id` when status=Draft)
Single scrollable page, max-width 1200px, with **right-side sticky anchor nav** (4 anchors) and a top action bar.

**Top action bar (sticky):**
- Left: `← 返回列表 / Back to list`, then Shipment No. and a status badge.
- Right: `存草稿 / Save Draft`, `提交 / Submit` (primary, gold), `列印 / Print`.

**Sections** (each is a `Card` component with section heading bilingual + anchor target):

##### 6.3.1 Header (`#header`)
Two-column form grid.
- BC Sales Order No. — read-only chip
- Shipment No. — read-only chip (auto-generated)
- Invoice Date — date picker
- Transport Mode — segmented control AIR / SEA / TRUCK; conditional fields:
  - **AIR**: Flight No., Flight Route (e.g. `TPE-AUH EY899/27JAN`), On Board Date, ETA, Port of Departure, Port of Destination, MAWB
  - **SEA**: Vessel Name, On Board Date, ETA, Port of Departure, Port of Destination, B/L No.
  - **TRUCK**: minimal — On Board Date, ETA only

##### 6.3.2 Address (`#address`)
Two side-by-side address blocks. Each: Company, Address (textarea), Phone, Contact, VAT No.
- Pre-filled from BC pull on creation; all fields editable.
- "Reset to BC" link per block (only shown if user has edited).

##### 6.3.3 Main Mark (`#mark`)
- Mark Content — large multiline textarea (~6 rows, monospace optional for stamp-like preview).
- Buyer PO# — single line.
- Made In — single line.

##### 6.3.4 Packing Lines (`#packing`)
Accordion cards (one card per Packing Line).

**Card collapsed state** (header always visible):
- Item No. + Description (left)
- Total NW, GW, Meas + Carton range (right, tabular-nums)
- Expand chevron

**Card expanded state:**
- Line fields (top form): Item No., Description, Container No., Shipping UOM (PAL/CTN/PCS), Shipping Qty, Packing UOM (CTN/PCS), Qty per Packing UOM, Packing NW per UOM
- Pallet sub-table:

| Pallet No. | Carton From | Carton To | Carton Qty | Item Qty/CTN | NW/CTN | GW/CTN | Meas/CTN | H | W | L | Total Pallet NW | Total Pallet GW | Total Pallet Meas |

Auto-calculated columns (greyed background, `auto` hover hint): Carton To, Total Pallet NW, Total Pallet GW, Total Pallet Meas.
- `+ 新增棧板 / Add Pallet` button at sub-table foot.
- Per-row delete (trash icon, confirm dialog).

**Card top-right:** `刪除 / Delete Line` action with confirm.

**Section foot:** sticky `+ 新增 Packing Line / Add Packing Line` button (full-width within section).

##### 6.3.5 Anchor nav (right rail, sticky)
Vertical list: 表頭 / Address / Mark / Packing. Active anchor highlighted in gold; clicking smooth-scrolls to section. Visible on viewport >= 1024px; hidden on smaller (rely on natural scroll).

#### 6.4 ShipmentForm — Read-only mode (status = Submitted | Confirmed | Posted)
Same component, with `mode="readonly"` prop. All inputs render as text. Action bar shows only `列印 / Print` and (if admin) status-transition CTAs:
- Submitted: `審核確認 / Confirm`
- Confirmed: `回寫 BC / Push to BC` (mocked — flips Posted)

#### 6.5 Print view (`/shipments/:id/print`)
Standalone route, no app chrome. Layout mirrors `refs/GH_Packing List.xlsx`:

```
┌──────────────────────────────────────────────────────────────┐
│ Grand Hall Enterprise Co., Ltd.        PACKING/WEIGHT LIST   │
│ 9th Fl., No. 298, Rueiguang Rd.,                             │
│ Neihu, Taipei, 114063, Taiwan          INVOICE NO.: GH26-0029│
│ TEL: 886-2-26591119  FAX: ...          DATE: 2026/01/26      │
│                                        PAGE: 1               │
├──────────────────────────────────┬───────────────────────────┤
│ SHIP TO:                         │ VESSEL NAME: BY AIR        │
│ AMTROL-ALFA                      │ SHIPMENT FROM: TAICHUNG... │
│ Estrada Nacional 206...          │ ON BOARD DATE: JAN.27,2026 │
│ Portugal                         │ TO: LEIXOES                │
│ TEL: ... ATTN: ...               │ ETA: 2026/01/29            │
├──────────────────────────────────┼───────────────────────────┤
│ MAIN MARK:                       │ BILL TO:                   │
│ AMTROL-ALFA                      │ AMTROL-ALFA Metalomecanica │
│ PO# 176463                       │ GUIMARAES, PORTUGAL        │
│ C/NO. <range>                    │ VAT PT500216738            │
│ MADE IN TAIWAN, R.O.C.           │                            │
│ MAWB: 607-52236236               │                            │
│ TPE-AUH EY899/27JAN              │                            │
├──────────────────────────────────┴───────────────────────────┤
│ PACKING No.│ DESCRIPTION         │ Quantity │ NW │ GW │ Meas │
├────────────┴─────────────────────┴──────────┴────┴────┴──────┤
│ PALLET NO. 1 (114*114*130CM)                                 │
│ 1-36     │ CC.VALCOM.00231                                   │
│          │ TILT VALVE PRETO PW260/PT325 PSI                  │
│          │ (V0401006)                                        │
│          │ @1,000 PCS/@16.25/@17.25KGS/@1.38CUFT, 36CTN      │
│          │ ... (qty / NW / GW / Meas in their columns)       │
│ PALLET NO. 2 (114*114*130CM)                                 │
│ 37-65    │ ...                                               │
│ ...                                                          │
├──────────────────────────────────────────────────────────────┤
│ TOTAL: 127 CARTONS    127,000 PCS    4 PLT=(127CTNS)         │
└──────────────────────────────────────────────────────────────┘
```

- Composition summary line per pallet uses the pattern observed in the xlsx: `@<itemQtyPerCarton>/@<nwPerCarton>/@<gwPerCarton>KGS/@<measPerCarton>CUFT, <cartonQty>CTN`.
- CSS `@media print` for paper output; on-screen renders the same A4 layout.
- Page-break-inside: avoid for each Packing Line group; allow between groups.
- Print button on form opens this route in a new tab; user uses browser Print → PDF.

### Stubbed (route exists, minimal content)
- `/login`, `/register` — placeholder forms (no real auth this iteration).
- `/`, `/dashboard` — welcome card with "Go to Shipments" CTA.
- `/profile` — placeholder "Coming soon".
- `/admin/*` — placeholder "Coming soon" (visible only when mock user has `isAdmin`).

---

## 7. Auto-calculation engine

### Pure functions in `src/domain/calc.ts`
```ts
export function calcSubLineDerived(s: PackingSubLineDraft): PackingSubLineDraft
// returns s with CartonTo, TotalPalletNw, TotalPalletGw, TotalPalletMeas filled

export function calcLineDerived(line: PackingLineDraft): PackingLineDraft
// folds sub-lines into Line totals + carton range (min/max across sub-lines)

export function assignCartonNumbers(lines: PackingLineDraft[]): PackingLineDraft[]
// runs on Submit only — sequentially numbers cartons across all sub-lines
// (stable order: line.SortOrder asc, then sub-line.SortOrder asc)
```

### Wiring
- React Hook Form's `useWatch` subscribes to relevant field paths (sub-line fields).
- A `useEffect` in the line-card component recomputes derived fields and writes them back via `setValue` with `{ shouldDirty: false }` so the form doesn't think the user touched them.
- Carton numbering preview in Draft: derive sequential ranges live, display read-only. **Persisted carton numbers are only assigned on Submit.**

### Visual treatment of calculated cells
- Background: `#F9FAFB` (very light grey)
- Cursor: not-allowed when hovered
- On hover: small "auto / 自動計算" tooltip
- Always tabular-nums

---

## 8. Status & save semantics

| Status | Form mode | Available actions |
|---|---|---|
| Draft | edit | Save Draft, Submit, Print, Delete |
| Submitted | read-only | Print; (admin) Confirm |
| Confirmed | read-only | Print; (admin) Push to BC |
| Posted | read-only | Print |

- "Save Draft" — explicit button. Mutates the mock store. Toast on success: "草稿已儲存 / Draft saved".
- "Submit" — validates with Zod schema, runs `assignCartonNumbers`, transitions Draft → Submitted, locks fields. Toast: "已提交 / Submitted".
- No auto-save. (Reason: while the calc engine is being shaken out, fields jumping mid-edit are surprising; auto-save can be added once stable.)
- Status badge always visible in form header (top-left, beside Shipment No.).

---

## 9. Component primitives

Components introduced this iteration (under `src/components/`):

| Component | Purpose |
|---|---|
| `AppShell` | Sidebar + topbar + outlet |
| `Sidebar`, `SidebarItem` | Nav with active rail |
| `Topbar` | Company name + user menu |
| `BilingualLabel` | Renders `中文 / English` consistently |
| `StatusBadge` | Status pill with color mapping |
| `Card`, `CardHeader`, `CardBody` | Section container |
| `StickyAnchorNav` | Right rail, scroll-spy |
| `SegmentedControl` | Transport Mode picker |
| `AddressBlock` | Reusable Ship-To/Bill-To card |
| `AccordionLineCard` | Packing line accordion |
| `PalletSubTable` | Editable sub-line grid with auto-calc cells |
| `CalculatedCell` | Read-only calculated value cell |
| `EmptyState` | Standardized empty illustration + CTA |
| `ConfirmDialog` | Delete confirmations |

Other UI primitives (Button, Input, Select, Dialog, Toast) come from shadcn/ui defaults with the GHP color tokens applied.

---

## 10. File layout (`ghp-ui/`)

```
ghp-ui/
  index.html
  vite.config.ts
  tailwind.config.ts
  src/
    main.tsx
    App.tsx                  # Router + QueryClient + providers
    routes.tsx               # Route definitions
    services/
      types.ts                 # Shared DTOs
      shipments.ts             # useShipments / useShipment / mutations
      bcOrders.ts              # useBcOrders
      auth.ts                  # (later iterations) useLogin / useRegister
      profile.ts               # (later iterations) useProfile / useTeam
      admin.ts                 # (later iterations) useSuppliers / useUsers
    mocks/
      api.ts
      db.ts
      fixtures/
        suppliers.ts
        users.ts
        shipments.ts
        bcOrders.ts
        exchangeRates.ts
    domain/
      calc.ts                # Auto-calc pure functions
      enums.ts               # TransportMode, ShipmentStatus, ...
    components/
      AppShell/
      Sidebar/
      Topbar/
      BilingualLabel.tsx
      StatusBadge.tsx
      Card/
      StickyAnchorNav.tsx
      SegmentedControl.tsx
      AddressBlock.tsx
      AccordionLineCard.tsx
      PalletSubTable.tsx
      CalculatedCell.tsx
      EmptyState.tsx
      ConfirmDialog.tsx
    features/
      shipment/
        ShipmentList.tsx
        ShipmentForm.tsx
        BcOrderPickerDialog.tsx
        sections/
          HeaderSection.tsx
          AddressSection.tsx
          MarkSection.tsx
          PackingSection.tsx
        print/
          PrintView.tsx
          print.css
        schema.ts            # Zod schemas
      auth/
        LoginPage.tsx        # placeholder
        RegisterPage.tsx     # placeholder
      dashboard/
        DashboardPage.tsx    # placeholder
      profile/
        ProfilePage.tsx      # placeholder
      admin/
        AdminPlaceholder.tsx # placeholder
    i18n/
      labels.ts              # bilingual { zh, en } pairs
    lib/
      cn.ts
      delay.ts
    styles/
      globals.css
      tokens.css             # GHP color CSS vars
```

---

## 11. Decisions pinned

- **Bilingual glossary** lives in `src/i18n/labels.ts` as the single source for `中文 / English` pairs. Add new pairs to that file before using them in components.
- **Sidebar collapse state** persists in `localStorage` under key `ghp-sidebar-collapsed`.
- **Toast library**: shadcn `sonner`.
- **Print page** is single-page only this iteration. Multi-page Packing Lists (when content overflows A4) get correct page-break behavior but the `PAGE: N` indicator stays as `PAGE: 1`. Multi-page pagination is tracked as a follow-up.

---

## 12. Acceptance — what "done" looks like for this iteration
- `npm run dev` in `ghp-ui/` opens a working app, no console errors.
- User can: log in (placeholder), see Shipments list (6 mocked rows), click `+ New`, pick a BC order, land on a Draft form pre-filled, edit all 4 sections, add/remove Packing Lines and Pallet sub-lines, see calculated totals update live, save draft, submit (status flips), print preview matches the xlsx layout.
- Read-only Submitted/Confirmed/Posted shipments render correctly with locked fields.
- Status badges, bilingual labels, sidebar nav work as specified.
- Visual style matches the GHP color tokens; tabular-nums applied everywhere numeric.
- `npm run build` produces a clean production bundle.

Out of scope: tests beyond a smoke test for `calc.ts` (the pure functions warrant unit tests; component tests come later).
