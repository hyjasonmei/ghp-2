# GHP Frontend Iteration 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a walkable Shipment workflow (list → BC picker → draft form → submit → print) in `ghp-ui/` against a mock data layer, matching `docs/superpowers/specs/2026-04-30-ghp-frontend-iteration-1-design.md`.

**Architecture:** Vite SPA. Components consume data via TanStack Query hooks exported from `src/services/`. Each hook's queryFn/mutationFn currently delegates to a typed in-memory mock store with simulated latency; when the real backend lands, only `src/services/*` files swap their implementations to `axios`/`fetch` calls — components are untouched. **Hard rule: components import from `@/services/*` only; importing `@/mocks/*` in feature code is a layering violation.** Auto-calc is pure functions hooked into React Hook Form via `useWatch`. Print is a separate route mirroring `refs/GH_Packing List.xlsx`.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, React Router v7, TanStack Query v5, React Hook Form, Zod, Vitest (calc only), sonner.

**Working directory:** `C:\data\grandhall\ghp` (current branch `master`).

---

## File Structure

```
ghp-ui/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── index.html
├── components.json                      # shadcn config
└── src/
    ├── main.tsx
    ├── App.tsx                          # QueryClient + RouterProvider
    ├── routes.tsx                       # Route tree
    ├── styles/
    │   ├── globals.css                  # Tailwind base + tokens
    │   └── tokens.css                   # GHP color CSS vars
    ├── lib/
    │   ├── cn.ts                        # tailwind-merge clsx helper
    │   └── delay.ts                     # jittered async delay
    ├── i18n/
    │   └── labels.ts                    # bilingual { zh, en } pairs
    ├── domain/
    │   ├── enums.ts                     # TransportMode, ShipmentStatus, ...
    │   └── calc.ts                      # Pure auto-calc functions
    ├── services/                        # The ONLY place components import data from
    │   ├── types.ts                     # Shared DTOs
    │   ├── shipments.ts                 # useShipments / useShipment / useCreateShipment / useUpdateShipment / useSubmitShipment
    │   └── bcOrders.ts                  # useBcOrders
    ├── mocks/
    │   ├── api.ts                       # Handlers
    │   ├── db.ts                        # In-memory store + seed
    │   └── fixtures/
    │       ├── suppliers.ts
    │       ├── users.ts
    │       ├── shipments.ts             # 6 shipments
    │       ├── bcOrders.ts              # 3 open orders
    │       └── exchangeRates.ts
    ├── components/
    │   ├── AppShell.tsx
    │   ├── Sidebar.tsx
    │   ├── Topbar.tsx
    │   ├── BilingualLabel.tsx
    │   ├── StatusBadge.tsx
    │   ├── Card.tsx
    │   ├── StickyAnchorNav.tsx
    │   ├── SegmentedControl.tsx
    │   ├── CalculatedCell.tsx
    │   ├── ConfirmDialog.tsx
    │   ├── EmptyState.tsx
    │   └── ui/                          # shadcn-generated primitives
    └── features/
        ├── auth/
        │   ├── LoginPage.tsx
        │   └── RegisterPage.tsx
        ├── dashboard/
        │   └── DashboardPage.tsx
        ├── profile/
        │   └── ProfilePage.tsx
        ├── admin/
        │   └── AdminPlaceholder.tsx
        └── shipment/
            ├── ShipmentList.tsx
            ├── BcOrderPickerDialog.tsx
            ├── ShipmentForm.tsx
            ├── schema.ts                # Zod schemas
            ├── sections/
            │   ├── HeaderSection.tsx
            │   ├── AddressSection.tsx
            │   ├── MarkSection.tsx
            │   └── PackingSection.tsx
            ├── components/
            │   ├── AccordionLineCard.tsx
            │   ├── PalletSubTable.tsx
            │   └── AddressBlock.tsx
            └── print/
                ├── PrintView.tsx
                └── print.css
└── tests/                               # Vitest
    └── domain/
        └── calc.test.ts
```

---

## Phase A — Scaffold

### Task 1: Initialize Vite + React 19 + TypeScript in `ghp-ui/`

**Files:**
- Create: `ghp-ui/package.json`, `ghp-ui/vite.config.ts`, `ghp-ui/tsconfig.json`, `ghp-ui/index.html`, `ghp-ui/src/main.tsx`, `ghp-ui/src/App.tsx`

- [ ] **Step 1: Scaffold via Vite CLI**

The directory `ghp-ui/` exists but has only `.gitkeep`. Remove it before scaffolding so Vite doesn't complain about non-empty dir.

Run:
```bash
rm ghp-ui/.gitkeep
cd C:/data/grandhall/ghp && npm create vite@latest ghp-ui -- --template react-ts
```

If the prompt asks to remove existing files, accept.

- [ ] **Step 2: Install dependencies**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install
```

Expected: `node_modules/` populated, no errors.

- [ ] **Step 3: Verify dev server boots**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm run dev
```

Expected: Vite prints "ready in ... ms" and a localhost URL. Stop the server (Ctrl-C) once verified.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): scaffold Vite + React 19 + TypeScript in ghp-ui/"
```

---

### Task 2: Add Tailwind CSS v4

**Files:**
- Create: `ghp-ui/postcss.config.js`, `ghp-ui/src/styles/globals.css`
- Modify: `ghp-ui/src/main.tsx` (import globals.css), `ghp-ui/package.json` (devDeps)

- [ ] **Step 1: Install Tailwind v4 + Vite plugin**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install -D tailwindcss@next @tailwindcss/vite@next
```

- [ ] **Step 2: Add Tailwind plugin to Vite config**

Edit `ghp-ui/vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 3: Add path alias to tsconfig**

In `ghp-ui/tsconfig.json`, ensure `compilerOptions` contains:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

(Add the keys if missing; merge with existing.)

- [ ] **Step 4: Create `src/styles/globals.css`**

```css
@import "tailwindcss";

@layer base {
  html {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
    font-size: 14px;
  }
  body {
    background: var(--ghp-surface);
    color: #111827;
  }
  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }
}
```

- [ ] **Step 5: Replace generated `App.css` import**

Delete `ghp-ui/src/App.css` and `ghp-ui/src/index.css`. In `ghp-ui/src/main.tsx`, replace any `import './index.css'` with:

```ts
import '@/styles/globals.css'
```

- [ ] **Step 6: Smoke test**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm run dev
```

Open the app — page renders with system font, no console errors. Stop server.

- [ ] **Step 7: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add Tailwind CSS v4 + path alias"
```

---

### Task 3: Add GHP design tokens

**Files:**
- Create: `ghp-ui/src/styles/tokens.css`
- Modify: `ghp-ui/src/styles/globals.css`

- [ ] **Step 1: Create `src/styles/tokens.css`**

```css
:root {
  --ghp-navy-900: #1B2B3A;
  --ghp-navy-950: #152333;
  --ghp-gold-500: #C17F24;
  --ghp-gold-600: #A66A1B;
  --ghp-surface: #F3F4F6;
  --ghp-card: #FFFFFF;
  --ghp-border: #E5E7EB;
  --ghp-text: #111827;
  --ghp-text-muted: #6B7280;
  --ghp-status-draft: #6B7280;
  --ghp-status-submitted: #F59E0B;
  --ghp-status-confirmed: #2563EB;
  --ghp-status-posted: #16A34A;
  --ghp-error: #EF4444;
  --ghp-row-hover: #F9FAFB;
  --ghp-calc-bg: #F9FAFB;
}
```

- [ ] **Step 2: Import tokens before Tailwind base**

Edit `ghp-ui/src/styles/globals.css` so the top reads:

```css
@import "./tokens.css";
@import "tailwindcss";

@layer base {
  /* ... existing base block ... */
}
```

- [ ] **Step 3: Verify in DevTools**

Run `npm run dev`, open the page, in browser DevTools inspect `:root` and confirm all `--ghp-*` vars are present.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add GHP design tokens (navy/gold/status colors)"
```

---

### Task 4: Add `cn` helper and `clsx`+`tailwind-merge`

**Files:**
- Create: `ghp-ui/src/lib/cn.ts`

- [ ] **Step 1: Install deps**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install clsx tailwind-merge
```

- [ ] **Step 2: Create `src/lib/cn.ts`**

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add cn() class merge helper"
```

---

### Task 5: Add React Router v7 + base routes

**Files:**
- Create: `ghp-ui/src/routes.tsx`
- Modify: `ghp-ui/src/App.tsx`, `ghp-ui/src/main.tsx`

- [ ] **Step 1: Install Router**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install react-router-dom@7
```

- [ ] **Step 2: Create `src/routes.tsx` with placeholder routes**

```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-xl font-semibold">{name}</h1>
    <p className="text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
  </div>
)

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/shipments" replace /> },
  { path: '/login', element: <Placeholder name="Login" /> },
  { path: '/register', element: <Placeholder name="Register" /> },
  { path: '/dashboard', element: <Placeholder name="Dashboard" /> },
  { path: '/shipments', element: <Placeholder name="Shipments" /> },
  { path: '/shipments/:id', element: <Placeholder name="Shipment" /> },
  { path: '/shipments/:id/print', element: <Placeholder name="Print" /> },
  { path: '/profile', element: <Placeholder name="Profile" /> },
  { path: '/admin/suppliers', element: <Placeholder name="Admin Suppliers" /> },
  { path: '/admin/users', element: <Placeholder name="Admin Users" /> },
  { path: '*', element: <Placeholder name="Not Found" /> },
])
```

- [ ] **Step 3: Wire RouterProvider in App.tsx**

Replace `ghp-ui/src/App.tsx` with:

```tsx
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'

export default function App() {
  return <RouterProvider router={router} />
}
```

- [ ] **Step 4: Verify routes**

Run `npm run dev`. Visit `/`, `/shipments`, `/profile`, `/admin/suppliers`. Each shows the placeholder. `/` redirects to `/shipments`.

- [ ] **Step 5: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add React Router v7 with placeholder routes"
```

---

### Task 6: Add TanStack Query

**Files:**
- Modify: `ghp-ui/src/App.tsx`

- [ ] **Step 1: Install Query + devtools**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install @tanstack/react-query @tanstack/react-query-devtools
```

- [ ] **Step 2: Wrap App with QueryClientProvider**

Replace `ghp-ui/src/App.tsx`:

```tsx
import { RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { router } from './routes'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

- [ ] **Step 3: Smoke test**

`npm run dev`. Page loads, no errors. React Query devtools icon appears bottom-right.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add TanStack Query provider + devtools"
```

---

## Phase B — Domain layer

### Task 7: Add domain enums

**Files:**
- Create: `ghp-ui/src/domain/enums.ts`

- [ ] **Step 1: Create `src/domain/enums.ts`**

```ts
export enum SupplierRole {
  Owner = 0,
  Member = 1,
}

export enum TransportMode {
  AIR = 0,
  SEA = 1,
  TRUCK = 2,
}

export enum ShipmentStatus {
  Draft = 0,
  Submitted = 1,
  Confirmed = 2,
  Posted = 3,
}

export enum ShippingUom {
  PAL = 0,
  CTN = 1,
  PCS = 2,
}

export enum PackingUom {
  CTN = 0,
  PCS = 1,
}

export const TransportModeLabel: Record<TransportMode, { zh: string; en: string }> = {
  [TransportMode.AIR]: { zh: '空運', en: 'AIR' },
  [TransportMode.SEA]: { zh: '海運', en: 'SEA' },
  [TransportMode.TRUCK]: { zh: '陸運', en: 'TRUCK' },
}

export const ShipmentStatusLabel: Record<ShipmentStatus, { zh: string; en: string }> = {
  [ShipmentStatus.Draft]: { zh: '草稿', en: 'Draft' },
  [ShipmentStatus.Submitted]: { zh: '已提交', en: 'Submitted' },
  [ShipmentStatus.Confirmed]: { zh: '已確認', en: 'Confirmed' },
  [ShipmentStatus.Posted]: { zh: '已過帳', en: 'Posted' },
}

export const ShippingUomLabel: Record<ShippingUom, string> = {
  [ShippingUom.PAL]: 'PAL',
  [ShippingUom.CTN]: 'CTN',
  [ShippingUom.PCS]: 'PCS',
}

export const PackingUomLabel: Record<PackingUom, string> = {
  [PackingUom.CTN]: 'CTN',
  [PackingUom.PCS]: 'PCS',
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(domain): add enums + bilingual labels"
```

---

### Task 8: Add service-layer DTOs

**Files:**
- Create: `ghp-ui/src/services/types.ts`

- [ ] **Step 1: Create `src/services/types.ts`**

```ts
import type {
  ShipmentStatus,
  TransportMode,
  ShippingUom,
  PackingUom,
  SupplierRole,
} from '@/domain/enums'

export interface SupplierDto {
  id: number
  code: string | null
  companyName: string
  taxId: string | null
  phone: string | null
  address: string | null
  bankName: string | null
  bankAccount: string | null
  isApproved: boolean
}

export interface UserDto {
  id: string
  userName: string
  email: string
  contactName: string
  phone: string | null
  supplierId: number | null
  supplierRole: SupplierRole
  isApproved: boolean
  isAdmin: boolean
}

export interface AddressDto {
  company: string
  address: string
  phone: string | null
  contact: string | null
  vatNo: string | null
}

export interface PackingSubLineDto {
  id: number | string
  packingLineId: number | string
  sortOrder: number
  palletNo: string
  cartonFrom: number
  cartonTo: number
  cartonQty: number
  itemQtyPerCarton: number
  nwPerCarton: number
  gwPerCarton: number
  measPerCarton: number
  palletHeight: number | null
  palletWidth: number | null
  palletLength: number | null
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export interface PackingLineDto {
  id: number | string
  shipmentId: number | string
  sortOrder: number
  bcOrderLineNo: string
  itemNo: string
  description: string
  containerNo: string | null
  shippingUom: ShippingUom
  shippingQty: number
  packingUom: PackingUom
  qtyPerPackingUom: number
  packingNwPerUom: number | null
  cartonFrom: number | null
  cartonTo: number | null
  totalNw: number | null
  totalGw: number | null
  totalMeas: number | null
  subLines: PackingSubLineDto[]
}

export interface ShipmentDto {
  id: number | string
  shipmentNo: string
  supplierId: number
  bcSalesOrderNo: string
  invoiceDate: string                   // YYYY-MM-DD
  transportMode: TransportMode
  vesselName: string | null
  flightNo: string | null
  flightRoute: string | null
  onBoardDate: string | null
  eta: string | null
  portOfDeparture: string | null
  portOfDestination: string | null
  mawbOrBlNo: string | null
  shipTo: AddressDto
  billTo: AddressDto
  markContent: string | null
  buyerPoNo: string | null
  madeIn: string | null
  status: ShipmentStatus
  bcSynced: boolean
  bcSyncedAt: string | null
  bcSyncError: string | null
  remarks: string | null
  createdAt: string
  updatedAt: string
  createdBy: string
  packingLines: PackingLineDto[]
}

export interface BcOrderLineDto {
  bcOrderLineNo: string
  itemNo: string
  description: string
  outstandingQty: number
}

export interface BcOrderDto {
  bcSalesOrderNo: string
  buyerPoNo: string | null
  shipTo: AddressDto
  billTo: AddressDto
  madeIn: string | null
  lines: BcOrderLineDto[]
}
```

- [ ] **Step 2: Compile-check**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(services): add typed DTOs for shipments/packing/BC orders"
```

---

### Task 9: TDD `calcSubLineDerived`

**Files:**
- Create: `ghp-ui/src/domain/calc.ts`, `ghp-ui/tests/domain/calc.test.ts`
- Modify: `ghp-ui/package.json`, `ghp-ui/vite.config.ts`

- [ ] **Step 1: Install Vitest**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install -D vitest @vitest/ui jsdom
```

- [ ] **Step 2: Add test script and Vitest config**

In `ghp-ui/package.json`, add to `"scripts"`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

Edit `ghp-ui/vite.config.ts` — add `test` config (Vitest reads it from Vite config). Replace the file with:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
```

- [ ] **Step 3: Write the failing test**

Create `ghp-ui/tests/domain/calc.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { calcSubLineDerived } from '@/domain/calc'

describe('calcSubLineDerived', () => {
  it('computes CartonTo, totals from cartonFrom + cartonQty + per-carton values', () => {
    const out = calcSubLineDerived({
      cartonFrom: 1,
      cartonQty: 36,
      nwPerCarton: 16.25,
      gwPerCarton: 17.25,
      measPerCarton: 1.38,
    })

    expect(out.cartonTo).toBe(36)
    expect(out.totalPalletNw).toBeCloseTo(585, 2)
    expect(out.totalPalletGw).toBeCloseTo(621, 2)
    expect(out.totalPalletMeas).toBeCloseTo(49.68, 2)
  })

  it('handles cartonFrom > 1 correctly', () => {
    const out = calcSubLineDerived({
      cartonFrom: 37,
      cartonQty: 29,
      nwPerCarton: 16.25,
      gwPerCarton: 17.25,
      measPerCarton: 1.38,
    })

    expect(out.cartonTo).toBe(65)
  })

  it('returns zero totals when cartonQty is 0', () => {
    const out = calcSubLineDerived({
      cartonFrom: 1,
      cartonQty: 0,
      nwPerCarton: 10,
      gwPerCarton: 11,
      measPerCarton: 1,
    })

    expect(out.cartonTo).toBe(0)
    expect(out.totalPalletNw).toBe(0)
    expect(out.totalPalletGw).toBe(0)
    expect(out.totalPalletMeas).toBe(0)
  })
})
```

- [ ] **Step 4: Run — expect failure**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: FAIL with "Cannot find module '@/domain/calc'" or similar.

- [ ] **Step 5: Implement `calcSubLineDerived`**

Create `ghp-ui/src/domain/calc.ts`:

```ts
export interface SubLineCalcInput {
  cartonFrom: number
  cartonQty: number
  nwPerCarton: number
  gwPerCarton: number
  measPerCarton: number
}

export interface SubLineCalcOutput {
  cartonTo: number
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export function calcSubLineDerived(s: SubLineCalcInput): SubLineCalcOutput {
  if (s.cartonQty <= 0) {
    return { cartonTo: 0, totalPalletNw: 0, totalPalletGw: 0, totalPalletMeas: 0 }
  }
  return {
    cartonTo: s.cartonFrom + s.cartonQty - 1,
    totalPalletNw: round2(s.nwPerCarton * s.cartonQty),
    totalPalletGw: round2(s.gwPerCarton * s.cartonQty),
    totalPalletMeas: round2(s.measPerCarton * s.cartonQty),
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}
```

- [ ] **Step 6: Run — expect pass**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: PASS (3 tests).

- [ ] **Step 7: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(domain): calcSubLineDerived with carton range and totals (TDD)"
```

---

### Task 10: TDD `calcLineDerived`

**Files:**
- Modify: `ghp-ui/src/domain/calc.ts`, `ghp-ui/tests/domain/calc.test.ts`

- [ ] **Step 1: Append failing tests**

Append to `ghp-ui/tests/domain/calc.test.ts`:

```ts
import { calcLineDerived } from '@/domain/calc'

describe('calcLineDerived', () => {
  it('folds sub-line totals into line totals and computes carton range', () => {
    const out = calcLineDerived({
      subLines: [
        { cartonFrom: 1, cartonTo: 36, totalPalletNw: 585, totalPalletGw: 621, totalPalletMeas: 49.68 },
        { cartonFrom: 37, cartonTo: 65, totalPalletNw: 471.25, totalPalletGw: 500.25, totalPalletMeas: 40.02 },
      ],
    })

    expect(out.cartonFrom).toBe(1)
    expect(out.cartonTo).toBe(65)
    expect(out.totalNw).toBeCloseTo(1056.25, 2)
    expect(out.totalGw).toBeCloseTo(1121.25, 2)
    expect(out.totalMeas).toBeCloseTo(89.7, 2)
  })

  it('returns null totals when no sub-lines', () => {
    const out = calcLineDerived({ subLines: [] })
    expect(out.cartonFrom).toBeNull()
    expect(out.cartonTo).toBeNull()
    expect(out.totalNw).toBeNull()
    expect(out.totalGw).toBeNull()
    expect(out.totalMeas).toBeNull()
  })
})
```

- [ ] **Step 2: Run — expect failure**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: FAIL on `calcLineDerived` not exported.

- [ ] **Step 3: Implement**

Append to `ghp-ui/src/domain/calc.ts`:

```ts
export interface LineCalcSubLine {
  cartonFrom: number
  cartonTo: number
  totalPalletNw: number
  totalPalletGw: number
  totalPalletMeas: number
}

export interface LineCalcInput {
  subLines: LineCalcSubLine[]
}

export interface LineCalcOutput {
  cartonFrom: number | null
  cartonTo: number | null
  totalNw: number | null
  totalGw: number | null
  totalMeas: number | null
}

export function calcLineDerived(line: LineCalcInput): LineCalcOutput {
  if (line.subLines.length === 0) {
    return { cartonFrom: null, cartonTo: null, totalNw: null, totalGw: null, totalMeas: null }
  }
  return {
    cartonFrom: Math.min(...line.subLines.map((s) => s.cartonFrom)),
    cartonTo: Math.max(...line.subLines.map((s) => s.cartonTo)),
    totalNw: round2(line.subLines.reduce((a, s) => a + s.totalPalletNw, 0)),
    totalGw: round2(line.subLines.reduce((a, s) => a + s.totalPalletGw, 0)),
    totalMeas: round2(line.subLines.reduce((a, s) => a + s.totalPalletMeas, 0)),
  }
}
```

- [ ] **Step 4: Run — expect pass**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: PASS (5 tests total).

- [ ] **Step 5: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(domain): calcLineDerived (TDD)"
```

---

### Task 11: TDD `assignCartonNumbers`

**Files:**
- Modify: `ghp-ui/src/domain/calc.ts`, `ghp-ui/tests/domain/calc.test.ts`

- [ ] **Step 1: Append failing test**

```ts
import { assignCartonNumbers } from '@/domain/calc'

describe('assignCartonNumbers', () => {
  it('numbers cartons sequentially across sub-lines in stable sort order', () => {
    const lines = [
      {
        sortOrder: 0,
        subLines: [
          { id: 'a', sortOrder: 1, cartonQty: 36 },
          { id: 'b', sortOrder: 0, cartonQty: 29 },
        ],
      },
      {
        sortOrder: 1,
        subLines: [
          { id: 'c', sortOrder: 0, cartonQty: 36 },
          { id: 'd', sortOrder: 1, cartonQty: 26 },
        ],
      },
    ]
    const out = assignCartonNumbers(lines)

    // Expected stable ordering: line0.b (1-29), line0.a (30-65), line1.c (66-101), line1.d (102-127)
    expect(out[0].subLines.find((s) => s.id === 'b')).toMatchObject({ cartonFrom: 1, cartonTo: 29 })
    expect(out[0].subLines.find((s) => s.id === 'a')).toMatchObject({ cartonFrom: 30, cartonTo: 65 })
    expect(out[1].subLines.find((s) => s.id === 'c')).toMatchObject({ cartonFrom: 66, cartonTo: 101 })
    expect(out[1].subLines.find((s) => s.id === 'd')).toMatchObject({ cartonFrom: 102, cartonTo: 127 })
  })

  it('skips zero-qty sub-lines without advancing the counter', () => {
    const lines = [{
      sortOrder: 0,
      subLines: [
        { id: 'a', sortOrder: 0, cartonQty: 10 },
        { id: 'b', sortOrder: 1, cartonQty: 0 },
        { id: 'c', sortOrder: 2, cartonQty: 5 },
      ],
    }]
    const out = assignCartonNumbers(lines)
    expect(out[0].subLines.find((s) => s.id === 'a')).toMatchObject({ cartonFrom: 1, cartonTo: 10 })
    expect(out[0].subLines.find((s) => s.id === 'b')).toMatchObject({ cartonFrom: 0, cartonTo: 0 })
    expect(out[0].subLines.find((s) => s.id === 'c')).toMatchObject({ cartonFrom: 11, cartonTo: 15 })
  })
})
```

- [ ] **Step 2: Run — expect failure**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: FAIL on `assignCartonNumbers` not exported.

- [ ] **Step 3: Implement**

Append to `ghp-ui/src/domain/calc.ts`:

```ts
export interface AssignCartonsSubLine {
  id: string | number
  sortOrder: number
  cartonQty: number
  cartonFrom?: number
  cartonTo?: number
}

export interface AssignCartonsLine {
  sortOrder: number
  subLines: AssignCartonsSubLine[]
}

export function assignCartonNumbers<L extends AssignCartonsLine>(lines: L[]): L[] {
  let cursor = 1
  const sortedLines = [...lines].sort((a, b) => a.sortOrder - b.sortOrder)

  return sortedLines.map((line) => {
    const sortedSubs = [...line.subLines].sort((a, b) => a.sortOrder - b.sortOrder)
    const newSubs = sortedSubs.map((s) => {
      if (s.cartonQty <= 0) {
        return { ...s, cartonFrom: 0, cartonTo: 0 }
      }
      const from = cursor
      const to = cursor + s.cartonQty - 1
      cursor = to + 1
      return { ...s, cartonFrom: from, cartonTo: to }
    })
    return { ...line, subLines: newSubs }
  }) as L[]
}
```

- [ ] **Step 4: Run — expect pass**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: PASS (7 tests total).

- [ ] **Step 5: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(domain): assignCartonNumbers across lines and sub-lines (TDD)"
```

---

## Phase C — i18n + mock data

### Task 12: Add bilingual labels file

**Files:**
- Create: `ghp-ui/src/i18n/labels.ts`

- [ ] **Step 1: Create `src/i18n/labels.ts`**

```ts
export interface BiLabel {
  zh: string
  en: string
}

export const L = {
  // Nav
  navDashboard:     { zh: '儀表板',   en: 'Dashboard' },
  navShipments:     { zh: '出貨單',   en: 'Shipments' },
  navProfile:       { zh: '個人設定', en: 'Profile' },
  navAdmin:         { zh: '管理',     en: 'Admin' },
  navSuppliers:     { zh: '供應商',   en: 'Suppliers' },
  navUsers:         { zh: '使用者',   en: 'Users' },

  // Shipments list
  shipmentNo:       { zh: '出貨單號',          en: 'Shipment No.' },
  bcSalesOrderNo:   { zh: 'BC 銷售訂單號',     en: 'BC Sales Order No.' },
  invoiceDate:      { zh: '發票日期',          en: 'Invoice Date' },
  transport:        { zh: '運輸',              en: 'Transport' },
  status:           { zh: '狀態',              en: 'Status' },
  updatedAt:        { zh: '更新時間',          en: 'Updated' },
  actions:          { zh: '操作',              en: 'Actions' },
  newShipment:      { zh: '新增出貨單',        en: 'New Shipment' },
  searchShipment:   { zh: '搜尋出貨單號或 BC 訂單號', en: 'Search Shipment No. or BC Order No.' },
  filterAll:        { zh: '全部',              en: 'All' },
  emptyShipments:   { zh: '尚無出貨單',        en: 'No shipments yet' },
  createFirst:      { zh: '建立第一張出貨單',  en: 'Create your first shipment' },

  // BC picker
  pickBcOrder:      { zh: '挑選 BC 訂單',          en: 'Pick a BC Order' },
  bcOrderEmpty:     { zh: '目前沒有待處理的 BC 訂單', en: 'No open BC orders' },
  createShipment:   { zh: '建立出貨單',            en: 'Create Shipment' },
  pickerLoading:    { zh: '正在從 BC 載入訂單…',   en: 'Loading orders from BC…' },
  pickerError:      { zh: '載入失敗',              en: 'Failed to load' },
  retry:            { zh: '重試',                  en: 'Retry' },

  // Form sections
  sectionHeader:    { zh: '表頭',           en: 'Header' },
  sectionAddress:   { zh: '收/付款地址',    en: 'Address' },
  sectionMark:      { zh: '主嘜頭',         en: 'Main Mark' },
  sectionPacking:   { zh: '品項明細',       en: 'Packing Lines' },

  // Form actions
  back:             { zh: '返回列表',   en: 'Back' },
  saveDraft:        { zh: '存草稿',     en: 'Save Draft' },
  submit:           { zh: '提交',       en: 'Submit' },
  print:            { zh: '列印',       en: 'Print' },
  confirm:          { zh: '審核確認',   en: 'Confirm' },
  pushToBc:         { zh: '回寫 BC',    en: 'Push to BC' },
  open:             { zh: '開啟',       en: 'Open' },
  delete:           { zh: '刪除',       en: 'Delete' },
  cancel:           { zh: '取消',       en: 'Cancel' },

  // Header fields
  transportMode:    { zh: '運輸方式',         en: 'Transport Mode' },
  vesselName:       { zh: '船名',             en: 'Vessel Name' },
  flightNo:         { zh: '航班號',           en: 'Flight No.' },
  flightRoute:      { zh: '航線',             en: 'Flight Route' },
  onBoardDate:      { zh: '裝船/上機日',      en: 'On Board Date' },
  eta:              { zh: '預計到達日',       en: 'ETA' },
  portOfDeparture:  { zh: '起運港',           en: 'Port of Departure' },
  portOfDestination:{ zh: '目的港',           en: 'Port of Destination' },
  mawbOrBlNo:       { zh: 'MAWB / B/L 號碼',  en: 'MAWB / B/L No.' },

  // Address fields
  shipTo:           { zh: '收貨方',     en: 'Ship To' },
  billTo:           { zh: '帳單方',     en: 'Bill To' },
  company:          { zh: '公司',       en: 'Company' },
  address:          { zh: '地址',       en: 'Address' },
  phone:            { zh: '電話',       en: 'Phone' },
  contact:          { zh: '聯絡人',     en: 'Contact' },
  vatNo:            { zh: 'VAT 號碼',   en: 'VAT No.' },

  // Mark fields
  markContent:      { zh: '嘜頭內容',     en: 'Mark Content' },
  buyerPoNo:        { zh: '買方 PO#',    en: 'Buyer PO#' },
  madeIn:           { zh: '產地',        en: 'Made In' },

  // Packing fields
  itemNo:           { zh: '品號',           en: 'Item No.' },
  description:      { zh: '品名',           en: 'Description' },
  containerNo:      { zh: '貨櫃號',         en: 'Container No.' },
  shippingUom:      { zh: '出貨單位',       en: 'Shipping UOM' },
  shippingQty:      { zh: '出貨數量',       en: 'Shipping Qty' },
  packingUom:       { zh: '裝箱單位',       en: 'Packing UOM' },
  qtyPerPackingUom: { zh: '每箱數量',       en: 'Qty per UOM' },
  packingNwPerUom:  { zh: '每箱淨重 (KGS)', en: 'NW per UOM (KGS)' },
  cartonRange:      { zh: 'C/NO 範圍',      en: 'Carton Range' },
  totalNw:          { zh: '總淨重',         en: 'Total NW' },
  totalGw:          { zh: '總毛重',         en: 'Total GW' },
  totalMeas:        { zh: '總材積',         en: 'Total Meas' },
  addPackingLine:   { zh: '新增 Packing Line', en: 'Add Packing Line' },

  // Pallet sub-line fields
  palletNo:         { zh: '棧板編號',       en: 'Pallet No.' },
  cartonFrom:       { zh: 'C/NO 起',        en: 'Carton From' },
  cartonTo:         { zh: 'C/NO 迄',        en: 'Carton To' },
  cartonQty:        { zh: '箱數',           en: 'Carton Qty' },
  itemQtyPerCarton: { zh: '每箱件數',       en: 'Item Qty/CTN' },
  nwPerCarton:      { zh: '每箱 NW',        en: 'NW/CTN' },
  gwPerCarton:      { zh: '每箱 GW',        en: 'GW/CTN' },
  measPerCarton:    { zh: '每箱材積',       en: 'Meas/CTN' },
  palletHeight:     { zh: '棧板高 (CM)',    en: 'H (CM)' },
  palletWidth:      { zh: '棧板寬 (CM)',    en: 'W (CM)' },
  palletLength:     { zh: '棧板長 (CM)',    en: 'L (CM)' },
  totalPalletNw:    { zh: '棧板總 NW',      en: 'Total Pallet NW' },
  totalPalletGw:    { zh: '棧板總 GW',      en: 'Total Pallet GW' },
  totalPalletMeas:  { zh: '棧板總材積',     en: 'Total Pallet Meas' },
  addPallet:        { zh: '新增棧板',       en: 'Add Pallet' },

  // Toasts
  draftSaved:       { zh: '草稿已儲存',     en: 'Draft saved' },
  submitted:        { zh: '已提交',         en: 'Submitted' },
  comingSoon:       { zh: '即將推出',       en: 'Coming soon' },
} as const satisfies Record<string, BiLabel>

export type LabelKey = keyof typeof L

export function bi(key: LabelKey): string {
  const l = L[key]
  return `${l.zh} / ${l.en}`
}
```

- [ ] **Step 2: Compile-check**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(i18n): bilingual labels glossary"
```

---

### Task 13: Add `delay` helper

**Files:**
- Create: `ghp-ui/src/lib/delay.ts`

- [ ] **Step 1: Create**

```ts
export function delay(minMs: number, maxMs?: number): Promise<void> {
  const max = maxMs ?? minMs
  const ms = minMs + Math.random() * (max - minMs)
  return new Promise((resolve) => setTimeout(resolve, ms))
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(lib): add jittered delay helper"
```

---

### Task 14: Add fixtures — suppliers, users, exchange rates

**Files:**
- Create: `ghp-ui/src/mocks/fixtures/suppliers.ts`, `ghp-ui/src/mocks/fixtures/users.ts`, `ghp-ui/src/mocks/fixtures/exchangeRates.ts`

- [ ] **Step 1: Create `suppliers.ts`**

```ts
import type { SupplierDto } from '@/services/types'

export const supplierFixtures: SupplierDto[] = [
  {
    id: 1,
    code: 'AMTROL',
    companyName: 'AMTROL Test Co.',
    taxId: '12345678',
    phone: '+886-2-26591119',
    address: '9th Fl., No. 298, Rueiguang Rd., Neihu, Taipei, 114063, Taiwan',
    bankName: 'Cathay United Bank',
    bankAccount: '012-345-678901',
    isApproved: true,
  },
]
```

- [ ] **Step 2: Create `users.ts`**

```ts
import { SupplierRole } from '@/domain/enums'
import type { UserDto } from '@/services/types'

export const userFixtures: UserDto[] = [
  {
    id: 'user-owner-001',
    userName: 'amtrol_owner',
    email: 'owner@amtrol.test',
    contactName: 'Eduardo Costa',
    phone: '+886-2-26591119',
    supplierId: 1,
    supplierRole: SupplierRole.Owner,
    isApproved: true,
    isAdmin: false,
  },
  {
    id: 'user-member-001',
    userName: 'amtrol_member',
    email: 'shipping@amtrol.test',
    contactName: 'Shipping Dept.',
    phone: null,
    supplierId: 1,
    supplierRole: SupplierRole.Member,
    isApproved: true,
    isAdmin: false,
  },
  {
    id: 'admin-001',
    userName: 'gh_admin',
    email: 'admin@grandhall.test',
    contactName: 'GH Admin',
    phone: null,
    supplierId: null,
    supplierRole: SupplierRole.Member,
    isApproved: true,
    isAdmin: true,
  },
]

export const currentUserId = 'user-owner-001'
```

- [ ] **Step 3: Create `exchangeRates.ts`**

```ts
export interface ExchangeRateFixture {
  id: number
  currencyCode: string
  buyValue: number
  sellValue: number
  periodStart: string
  periodEnd: string
  fetchedAt: string
}

export const exchangeRateFixtures: ExchangeRateFixture[] = [
  { id: 1, currencyCode: 'USD', buyValue: 31.455, sellValue: 31.555, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 2, currencyCode: 'EUR', buyValue: 33.812, sellValue: 33.912, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 3, currencyCode: 'JPY', buyValue: 0.2078, sellValue: 0.2118, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 4, currencyCode: 'CNY', buyValue: 4.305, sellValue: 4.345, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 5, currencyCode: 'HKD', buyValue: 4.012, sellValue: 4.072, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
  { id: 6, currencyCode: 'GBP', buyValue: 39.245, sellValue: 39.495, periodStart: '2026-05-01', periodEnd: '2026-05-10', fetchedAt: '2026-05-01T00:00:00Z' },
]
```

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(mocks): supplier/user/rate fixtures"
```

---

### Task 15: Add fixtures — BC orders + shipments

**Files:**
- Create: `ghp-ui/src/mocks/fixtures/bcOrders.ts`, `ghp-ui/src/mocks/fixtures/shipments.ts`

- [ ] **Step 1: Create `bcOrders.ts`**

```ts
import type { BcOrderDto, AddressDto } from '@/services/types'

const amtrolShipTo: AddressDto = {
  company: 'AMTROL-ALFA',
  address: 'Estrada Nacional 206, km. 38 Brito,\nApartado 37- 48 Guimaraes 4805-026\nPortugal',
  phone: '+351 253 540 200',
  contact: 'Eduardo Costa',
  vatNo: 'PT500216738',
}

const amtrolBillTo: AddressDto = {
  company: 'AMTROL-ALFA Metalomecanica S.A.',
  address: 'GUIMARAES, PORTUGAL',
  phone: null,
  contact: null,
  vatNo: 'PT500216738',
}

export const bcOrderFixtures: BcOrderDto[] = [
  {
    bcSalesOrderNo: 'SO-2026-0042',
    buyerPoNo: '178201',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231', description: 'TILT VALVE PRETO PW260/PT325 PSI (V0401006)', outstandingQty: 50000 },
    ],
  },
  {
    bcSalesOrderNo: 'SO-2026-0043',
    buyerPoNo: '178215',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00099', description: 'REGULATOR ASSY 30PSI', outstandingQty: 12000 },
      { bcOrderLineNo: '20000', itemNo: 'CC.VALCOM.00100', description: 'REGULATOR ASSY 60PSI', outstandingQty: 8000 },
    ],
  },
  {
    bcSalesOrderNo: 'SO-2026-0044',
    buyerPoNo: '178301',
    shipTo: amtrolShipTo,
    billTo: amtrolBillTo,
    madeIn: 'TAIWAN, R.O.C.',
    lines: [
      { bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00450', description: 'BURNER ASSY STD', outstandingQty: 5000 },
    ],
  },
]
```

- [ ] **Step 2: Create `shipments.ts` with the 6 mock shipments**

```ts
import { ShipmentStatus, TransportMode, ShippingUom, PackingUom } from '@/domain/enums'
import type { ShipmentDto, AddressDto } from '@/services/types'

const shipTo: AddressDto = {
  company: 'AMTROL-ALFA',
  address: 'Estrada Nacional 206, km. 38 Brito,\nApartado 37- 48 Guimaraes 4805-026\nPortugal',
  phone: '+351 253 540 200',
  contact: 'Eduardo Costa',
  vatNo: 'PT500216738',
}

const billTo: AddressDto = {
  company: 'AMTROL-ALFA Metalomecanica S.A.',
  address: 'GUIMARAES, PORTUGAL',
  phone: null,
  contact: null,
  vatNo: 'PT500216738',
}

// Reference: refs/GH_Packing List.xlsx — used for the Posted shipment
export const shipmentFixtures: ShipmentDto[] = [
  // 1. Posted — full xlsx-matching shipment
  {
    id: 1, shipmentNo: 'GH26-0029', supplierId: 1, bcSalesOrderNo: 'SO-2026-0029',
    invoiceDate: '2026-01-26',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'EY899', flightRoute: 'TPE-AUH EY899/27JAN, AUH-LIS EY099/29JAN',
    onBoardDate: '2026-01-27', eta: '2026-01-29',
    portOfDeparture: 'TAICHUNG, TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: '607-52236236',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 176463\nC/NO. 1-127\nMADE IN TAIWAN\nR.O.C.',
    buyerPoNo: '176463', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Posted, bcSynced: true, bcSyncedAt: '2026-01-26T10:00:00Z', bcSyncError: null,
    remarks: null,
    createdAt: '2026-01-25T08:00:00Z', updatedAt: '2026-01-26T10:00:00Z', createdBy: 'user-owner-001',
    packingLines: [{
      id: 1, shipmentId: 1, sortOrder: 0,
      bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231',
      description: 'TILT VALVE PRETO PW260/PT325 PSI (V0401006)',
      containerNo: null,
      shippingUom: ShippingUom.PCS, shippingQty: 127000,
      packingUom: PackingUom.CTN, qtyPerPackingUom: 1000,
      packingNwPerUom: 16.25,
      cartonFrom: 1, cartonTo: 127, totalNw: 1907.5, totalGw: 2034.5, totalMeas: 175.26,
      subLines: [
        { id: 1, packingLineId: 1, sortOrder: 0, palletNo: 'PAL01', cartonFrom: 1, cartonTo: 36, cartonQty: 36, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 585, totalPalletGw: 621, totalPalletMeas: 49.68 },
        { id: 2, packingLineId: 1, sortOrder: 1, palletNo: 'PAL02', cartonFrom: 37, cartonTo: 65, cartonQty: 29, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 471.25, totalPalletGw: 500.25, totalPalletMeas: 40.02 },
        { id: 3, packingLineId: 1, sortOrder: 2, palletNo: 'PAL03', cartonFrom: 66, cartonTo: 101, cartonQty: 36, itemQtyPerCarton: 1000, nwPerCarton: 11.39, gwPerCarton: 12.39, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 410.04, totalPalletGw: 446.04, totalPalletMeas: 49.68 },
        { id: 4, packingLineId: 1, sortOrder: 3, palletNo: 'PAL04', cartonFrom: 102, cartonTo: 127, cartonQty: 26, itemQtyPerCarton: 1000, nwPerCarton: 18.15, gwPerCarton: 19.15, measPerCarton: 1.38, palletHeight: 102, palletWidth: 114, palletLength: 114, totalPalletNw: 471.9, totalPalletGw: 497.9, totalPalletMeas: 35.88 },
      ],
    }],
  },

  // 2. Confirmed
  {
    id: 2, shipmentNo: 'GH26-0030', supplierId: 1, bcSalesOrderNo: 'SO-2026-0030',
    invoiceDate: '2026-02-15',
    transportMode: TransportMode.SEA,
    vesselName: 'OOCL VIOLET V-007E', flightNo: null, flightRoute: null,
    onBoardDate: '2026-02-18', eta: '2026-03-15',
    portOfDeparture: 'KAOHSIUNG, TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: 'OOLU2503151234',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 177200\nMADE IN TAIWAN',
    buyerPoNo: '177200', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Confirmed, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-02-10T08:00:00Z', updatedAt: '2026-02-16T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [],
  },

  // 3. Submitted
  {
    id: 3, shipmentNo: 'GH26-0031', supplierId: 1, bcSalesOrderNo: 'SO-2026-0031',
    invoiceDate: '2026-04-01',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'CI51', flightRoute: 'TPE-LAX CI51/02APR',
    onBoardDate: '2026-04-02', eta: '2026-04-02',
    portOfDeparture: 'TAIPEI, TAIWAN', portOfDestination: 'LOS ANGELES',
    mawbOrBlNo: '297-12345678',
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 177500',
    buyerPoNo: '177500', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Submitted, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-03-30T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z', createdBy: 'user-member-001',
    packingLines: [],
  },

  // 4. Draft (with some packing lines)
  {
    id: 4, shipmentNo: 'GH26-0032', supplierId: 1, bcSalesOrderNo: 'SO-2026-0042',
    invoiceDate: '2026-04-28',
    transportMode: TransportMode.AIR,
    vesselName: null, flightNo: 'EY899', flightRoute: 'TPE-AUH EY899/29APR',
    onBoardDate: '2026-04-29', eta: '2026-05-01',
    portOfDeparture: 'TAIWAN', portOfDestination: 'LEIXOES',
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 178201',
    buyerPoNo: '178201', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Draft, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-04-27T08:00:00Z', updatedAt: '2026-04-28T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [{
      id: 10, shipmentId: 4, sortOrder: 0,
      bcOrderLineNo: '10000', itemNo: 'CC.VALCOM.00231',
      description: 'TILT VALVE PRETO PW260/PT325 PSI',
      containerNo: null,
      shippingUom: ShippingUom.PCS, shippingQty: 50000,
      packingUom: PackingUom.CTN, qtyPerPackingUom: 1000,
      packingNwPerUom: 16.25,
      cartonFrom: null, cartonTo: null, totalNw: null, totalGw: null, totalMeas: null,
      subLines: [
        { id: 100, packingLineId: 10, sortOrder: 0, palletNo: 'PAL01', cartonFrom: 1, cartonTo: 25, cartonQty: 25, itemQtyPerCarton: 1000, nwPerCarton: 16.25, gwPerCarton: 17.25, measPerCarton: 1.38, palletHeight: 130, palletWidth: 114, palletLength: 114, totalPalletNw: 406.25, totalPalletGw: 431.25, totalPalletMeas: 34.5 },
      ],
    }],
  },

  // 5. Draft (empty)
  {
    id: 5, shipmentNo: 'GH26-0033', supplierId: 1, bcSalesOrderNo: 'SO-2026-0043',
    invoiceDate: '2026-04-30',
    transportMode: TransportMode.SEA,
    vesselName: null, flightNo: null, flightRoute: null,
    onBoardDate: null, eta: null,
    portOfDeparture: null, portOfDestination: null,
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: null, buyerPoNo: null, madeIn: null,
    status: ShipmentStatus.Draft, bcSynced: false, bcSyncedAt: null, bcSyncError: null,
    remarks: null, createdAt: '2026-04-30T08:00:00Z', updatedAt: '2026-04-30T08:00:00Z', createdBy: 'user-member-001',
    packingLines: [],
  },

  // 6. Posted with BC sync error
  {
    id: 6, shipmentNo: 'GH26-0028', supplierId: 1, bcSalesOrderNo: 'SO-2026-0028',
    invoiceDate: '2026-01-10',
    transportMode: TransportMode.TRUCK,
    vesselName: null, flightNo: null, flightRoute: null,
    onBoardDate: '2026-01-10', eta: '2026-01-12',
    portOfDeparture: null, portOfDestination: null,
    mawbOrBlNo: null,
    shipTo, billTo,
    markContent: 'AMTROL-ALFA\nPO# 176010',
    buyerPoNo: '176010', madeIn: 'TAIWAN, R.O.C.',
    status: ShipmentStatus.Posted, bcSynced: false, bcSyncedAt: null,
    bcSyncError: 'BC API timeout (mocked)',
    remarks: null, createdAt: '2026-01-09T08:00:00Z', updatedAt: '2026-01-10T08:00:00Z', createdBy: 'user-owner-001',
    packingLines: [],
  },
]
```

- [ ] **Step 3: Compile-check**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(mocks): BC orders + 6 shipment fixtures (incl. xlsx-matching GH26-0029)"
```

---

### Task 16: Add in-memory store `db.ts`

**Files:**
- Create: `ghp-ui/src/mocks/db.ts`

- [ ] **Step 1: Create**

```ts
import { supplierFixtures } from './fixtures/suppliers'
import { userFixtures, currentUserId } from './fixtures/users'
import { shipmentFixtures } from './fixtures/shipments'
import { bcOrderFixtures } from './fixtures/bcOrders'
import { exchangeRateFixtures } from './fixtures/exchangeRates'
import type { ShipmentDto, BcOrderDto, SupplierDto, UserDto } from '@/services/types'

interface MockDb {
  suppliers: SupplierDto[]
  users: UserDto[]
  shipments: ShipmentDto[]
  bcOrders: BcOrderDto[]
  exchangeRates: typeof exchangeRateFixtures
  currentUserId: string
  shipmentSeq: number
  packingLineSeq: number
  packingSubLineSeq: number
}

export const db: MockDb = {
  suppliers: structuredClone(supplierFixtures),
  users: structuredClone(userFixtures),
  shipments: structuredClone(shipmentFixtures),
  bcOrders: structuredClone(bcOrderFixtures),
  exchangeRates: structuredClone(exchangeRateFixtures),
  currentUserId,
  shipmentSeq: 100,
  packingLineSeq: 1000,
  packingSubLineSeq: 10000,
}

export function nextShipmentNo(): string {
  const yy = new Date().getFullYear() % 100
  db.shipmentSeq += 1
  return `GH${yy}-${String(db.shipmentSeq).padStart(4, '0')}`
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(mocks): in-memory store seeded from fixtures"
```

---

### Task 17: Add mock API handlers

**Files:**
- Create: `ghp-ui/src/mocks/api.ts`

- [ ] **Step 1: Create**

```ts
import { db, nextShipmentNo } from './db'
import { delay } from '@/lib/delay'
import type { ShipmentDto, BcOrderDto, AddressDto } from '@/services/types'
import { ShipmentStatus, TransportMode } from '@/domain/enums'
import { assignCartonNumbers } from '@/domain/calc'

export const mockApi = {
  async listShipments(supplierId: number): Promise<ShipmentDto[]> {
    await delay(200, 500)
    return db.shipments.filter((s) => s.supplierId === supplierId)
  },

  async getShipment(id: number | string): Promise<ShipmentDto> {
    await delay(150, 350)
    const found = db.shipments.find((s) => String(s.id) === String(id))
    if (!found) throw new Error(`Shipment ${id} not found`)
    return structuredClone(found)
  },

  async listBcOrders(): Promise<BcOrderDto[]> {
    await delay(400, 800)
    return structuredClone(db.bcOrders)
  },

  async createShipment(args: { bcSalesOrderNo: string; supplierId: number }): Promise<ShipmentDto> {
    await delay(300, 600)
    const bcOrder = db.bcOrders.find((o) => o.bcSalesOrderNo === args.bcSalesOrderNo)
    if (!bcOrder) throw new Error(`BC order ${args.bcSalesOrderNo} not found`)

    const empty: AddressDto = { company: '', address: '', phone: null, contact: null, vatNo: null }
    const newShipment: ShipmentDto = {
      id: ++db.shipmentSeq,
      shipmentNo: nextShipmentNo(),
      supplierId: args.supplierId,
      bcSalesOrderNo: args.bcSalesOrderNo,
      invoiceDate: new Date().toISOString().slice(0, 10),
      transportMode: TransportMode.AIR,
      vesselName: null, flightNo: null, flightRoute: null,
      onBoardDate: null, eta: null,
      portOfDeparture: null, portOfDestination: null,
      mawbOrBlNo: null,
      shipTo: structuredClone(bcOrder.shipTo) ?? empty,
      billTo: structuredClone(bcOrder.billTo) ?? empty,
      markContent: null,
      buyerPoNo: bcOrder.buyerPoNo,
      madeIn: bcOrder.madeIn,
      status: ShipmentStatus.Draft,
      bcSynced: false, bcSyncedAt: null, bcSyncError: null,
      remarks: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: db.currentUserId,
      packingLines: bcOrder.lines.map((line, idx) => ({
        id: ++db.packingLineSeq,
        shipmentId: db.shipmentSeq,
        sortOrder: idx,
        bcOrderLineNo: line.bcOrderLineNo,
        itemNo: line.itemNo,
        description: line.description,
        containerNo: null,
        shippingUom: 2 /* PCS */,
        shippingQty: line.outstandingQty,
        packingUom: 0 /* CTN */,
        qtyPerPackingUom: 1000,
        packingNwPerUom: null,
        cartonFrom: null, cartonTo: null,
        totalNw: null, totalGw: null, totalMeas: null,
        subLines: [],
      })),
    }
    db.shipments.unshift(newShipment)
    return structuredClone(newShipment)
  },

  async updateShipment(id: number | string, patch: Partial<ShipmentDto>): Promise<ShipmentDto> {
    await delay(200, 500)
    const idx = db.shipments.findIndex((s) => String(s.id) === String(id))
    if (idx === -1) throw new Error(`Shipment ${id} not found`)
    db.shipments[idx] = {
      ...db.shipments[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    return structuredClone(db.shipments[idx])
  },

  async submitShipment(id: number | string): Promise<ShipmentDto> {
    await delay(400, 800)
    const idx = db.shipments.findIndex((s) => String(s.id) === String(id))
    if (idx === -1) throw new Error(`Shipment ${id} not found`)
    const s = db.shipments[idx]
    if (s.status !== ShipmentStatus.Draft) throw new Error('Only Draft can be submitted')

    // Run final carton numbering
    const numbered = assignCartonNumbers(s.packingLines.map((l) => ({
      sortOrder: l.sortOrder,
      subLines: l.subLines.map((sl) => ({ id: sl.id, sortOrder: sl.sortOrder, cartonQty: sl.cartonQty })),
    })))
    const subById = new Map<string | number, { cartonFrom: number; cartonTo: number }>()
    numbered.forEach((line) => line.subLines.forEach((sl) => {
      subById.set(sl.id, { cartonFrom: (sl as { cartonFrom: number }).cartonFrom, cartonTo: (sl as { cartonTo: number }).cartonTo })
    }))
    s.packingLines = s.packingLines.map((l) => ({
      ...l,
      subLines: l.subLines.map((sl) => {
        const n = subById.get(sl.id)
        return n ? { ...sl, cartonFrom: n.cartonFrom, cartonTo: n.cartonTo } : sl
      }),
    }))
    s.status = ShipmentStatus.Submitted
    s.updatedAt = new Date().toISOString()
    return structuredClone(s)
  },
}
```

- [ ] **Step 2: Compile-check**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(mocks): API handlers (list/get/create/update/submit + BC orders)"
```

---

### Task 18: Add service-layer hooks (shipments + BC orders)

**Files:**
- Create: `ghp-ui/src/services/shipments.ts`, `ghp-ui/src/services/bcOrders.ts`

**Architecture rule:** services are the *only* boundary between components and the mock store. Components must `import` from `@/services/*`, never from `@/mocks/*`. When the real backend ships, only the function bodies inside these service files change.

- [ ] **Step 1: Create `src/services/shipments.ts`** — all shipment queries + mutations co-located

```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mockApi } from '@/mocks/api'
import { db } from '@/mocks/db'
import type { ShipmentDto } from './types'

export const shipmentKeys = {
  all: (supplierId: number) => ['shipments', supplierId] as const,
  one: (id: number | string) => ['shipment', String(id)] as const,
}

function currentSupplierId(): number {
  return db.users.find((u) => u.id === db.currentUserId)?.supplierId ?? 1
}

export function useShipments() {
  const supplierId = currentSupplierId()
  return useQuery({
    queryKey: shipmentKeys.all(supplierId),
    queryFn: () => mockApi.listShipments(supplierId),
  })
}

export function useShipment(id: number | string | undefined) {
  return useQuery({
    queryKey: shipmentKeys.one(id ?? ''),
    queryFn: () => mockApi.getShipment(id!),
    enabled: id != null,
  })
}

export function useCreateShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (bcSalesOrderNo: string) =>
      mockApi.createShipment({ bcSalesOrderNo, supplierId: currentSupplierId() }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.all(created.supplierId) })
    },
  })
}

export function useUpdateShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (args: { id: number | string; patch: Partial<ShipmentDto> }) =>
      mockApi.updateShipment(args.id, args.patch),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.one(updated.id) })
      qc.invalidateQueries({ queryKey: shipmentKeys.all(updated.supplierId) })
    },
  })
}

export function useSubmitShipment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => mockApi.submitShipment(id),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: shipmentKeys.one(updated.id) })
      qc.invalidateQueries({ queryKey: shipmentKeys.all(updated.supplierId) })
    },
  })
}
```

- [ ] **Step 2: Create `src/services/bcOrders.ts`**

```ts
import { useQuery } from '@tanstack/react-query'
import { mockApi } from '@/mocks/api'

export const bcOrderKeys = {
  all: () => ['bcOrders'] as const,
}

export function useBcOrders(enabled = false) {
  return useQuery({
    queryKey: bcOrderKeys.all(),
    queryFn: () => mockApi.listBcOrders(),
    enabled,
    staleTime: 60_000,
  })
}
```

- [ ] **Step 3: Compile-check**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(services): TanStack Query hooks for shipments + BC orders"
```

---

## Phase D — Component primitives

### Task 19: Add shadcn/ui base + sonner

**Files:**
- Create: `ghp-ui/components.json`, `ghp-ui/src/components/ui/*` (auto-generated)

- [ ] **Step 1: Install shadcn deps**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install class-variance-authority lucide-react @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-popover @radix-ui/react-select @radix-ui/react-tabs @radix-ui/react-toggle-group sonner
```

- [ ] **Step 2: Create `components.json`**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": false
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/cn",
    "lib": "@/lib"
  }
}
```

- [ ] **Step 3: Manually create `src/components/ui/button.tsx` (avoiding shadcn CLI to keep things controlled)**

```tsx
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--ghp-gold-500)] text-white hover:bg-[var(--ghp-gold-600)] focus-visible:ring-[var(--ghp-gold-500)]',
        secondary: 'bg-white border border-[var(--ghp-border)] text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]',
        ghost: 'text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]',
        danger: 'bg-[var(--ghp-error)] text-white hover:bg-red-600',
        link: 'text-[var(--ghp-gold-500)] underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-4 text-sm',
        lg: 'h-10 px-5 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  }
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  }
)
Button.displayName = 'Button'
```

- [ ] **Step 4: Create `src/components/ui/input.tsx`**

```tsx
import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-md border border-[var(--ghp-border)] bg-white px-3 text-sm',
        'placeholder:text-[var(--ghp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ghp-gold-500)] focus:ring-offset-1',
        'disabled:bg-[var(--ghp-calc-bg)] disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'
```

- [ ] **Step 5: Create `src/components/ui/textarea.tsx`**

```tsx
import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'min-h-20 w-full rounded-md border border-[var(--ghp-border)] bg-white px-3 py-2 text-sm',
        'placeholder:text-[var(--ghp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ghp-gold-500)] focus:ring-offset-1',
        'disabled:bg-[var(--ghp-calc-bg)]',
        className
      )}
      {...props}
    />
  )
)
Textarea.displayName = 'Textarea'
```

- [ ] **Step 6: Add `Toaster` to App**

In `ghp-ui/src/App.tsx`, add `import { Toaster } from 'sonner'` and render `<Toaster richColors position="top-right" />` inside `QueryClientProvider`.

- [ ] **Step 7: Compile + commit**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): add Button/Input/Textarea primitives + sonner"
```

---

### Task 20: BilingualLabel and StatusBadge

**Files:**
- Create: `ghp-ui/src/components/BilingualLabel.tsx`, `ghp-ui/src/components/StatusBadge.tsx`

- [ ] **Step 1: BilingualLabel**

```tsx
import { L, type LabelKey } from '@/i18n/labels'
import { cn } from '@/lib/cn'

interface Props {
  k: LabelKey
  className?: string
  required?: boolean
}

export function BilingualLabel({ k, className, required }: Props) {
  const l = L[k]
  return (
    <label className={cn('block text-[13px] font-medium text-[var(--ghp-text)]', className)}>
      {l.zh} <span className="text-[var(--ghp-text-muted)] font-normal">/ {l.en}</span>
      {required && <span className="text-[var(--ghp-error)] ml-1">*</span>}
    </label>
  )
}
```

- [ ] **Step 2: StatusBadge**

```tsx
import { ShipmentStatus, ShipmentStatusLabel } from '@/domain/enums'
import { cn } from '@/lib/cn'

const colorByStatus: Record<ShipmentStatus, string> = {
  [ShipmentStatus.Draft]:     'bg-gray-100 text-gray-700 border-gray-300',
  [ShipmentStatus.Submitted]: 'bg-amber-50 text-amber-800 border-amber-300',
  [ShipmentStatus.Confirmed]: 'bg-blue-50 text-blue-800 border-blue-300',
  [ShipmentStatus.Posted]:    'bg-green-50 text-green-800 border-green-300',
}

interface Props {
  status: ShipmentStatus
  className?: string
}

export function StatusBadge({ status, className }: Props) {
  const l = ShipmentStatusLabel[status]
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
      colorByStatus[status],
      className
    )}>
      {l.zh} / {l.en}
    </span>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): BilingualLabel + StatusBadge"
```

---

### Task 21: Card / CardHeader / CardBody

**Files:**
- Create: `ghp-ui/src/components/Card.tsx`

- [ ] **Step 1: Create**

```tsx
import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('bg-[var(--ghp-card)] border border-[var(--ghp-border)] rounded-lg', className)} {...props} />
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  anchorId?: string
}

export function CardHeader({ title, subtitle, actions, anchorId, className, ...props }: CardHeaderProps) {
  return (
    <div id={anchorId} className={cn('px-5 py-3 border-b border-[var(--ghp-border)] flex items-center justify-between scroll-mt-20', className)} {...props}>
      <div>
        <h2 className="text-base font-semibold text-[var(--ghp-text)]">{title}</h2>
        {subtitle && <p className="text-xs text-[var(--ghp-text-muted)] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 py-4', className)} {...props} />
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): Card / CardHeader / CardBody"
```

---

### Task 22: SegmentedControl, CalculatedCell, ConfirmDialog, EmptyState

**Files:**
- Create: `ghp-ui/src/components/SegmentedControl.tsx`, `ghp-ui/src/components/CalculatedCell.tsx`, `ghp-ui/src/components/ConfirmDialog.tsx`, `ghp-ui/src/components/EmptyState.tsx`

- [ ] **Step 1: SegmentedControl**

```tsx
import { cn } from '@/lib/cn'

interface Option<T extends string | number> { value: T; label: string }
interface Props<T extends string | number> {
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  className?: string
  disabled?: boolean
}

export function SegmentedControl<T extends string | number>({ value, options, onChange, className, disabled }: Props<T>) {
  return (
    <div className={cn('inline-flex rounded-md border border-[var(--ghp-border)] bg-white p-0.5', className)} role="radiogroup">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3 h-7 text-xs rounded transition-colors',
              active
                ? 'bg-[var(--ghp-navy-900)] text-white'
                : 'text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: CalculatedCell**

```tsx
import { cn } from '@/lib/cn'

interface Props {
  value: string | number | null | undefined
  className?: string
  title?: string
}

export function CalculatedCell({ value, className, title = '自動計算 / auto' }: Props) {
  return (
    <div
      title={title}
      className={cn(
        'h-9 px-3 flex items-center text-sm tabular-nums rounded-md border border-[var(--ghp-border)]',
        'bg-[var(--ghp-calc-bg)] text-[var(--ghp-text-muted)] cursor-not-allowed',
        className
      )}
    >
      {value == null || value === '' ? '—' : value}
    </div>
  )
}
```

- [ ] **Step 3: ConfirmDialog**

```tsx
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/components/ui/button'

interface Props {
  open: boolean
  title: string
  description?: string
  confirmText: string
  cancelText: string
  onConfirm: () => void
  onCancel: () => void
  destructive?: boolean
}

export function ConfirmDialog({ open, title, description, confirmText, cancelText, onConfirm, onCancel, destructive }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[420px] bg-white rounded-lg p-6 shadow-xl">
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          {description && <Dialog.Description className="text-sm text-[var(--ghp-text-muted)] mt-2">{description}</Dialog.Description>}
          <div className="flex justify-end gap-2 mt-5">
            <Button variant="secondary" onClick={onCancel}>{cancelText}</Button>
            <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>{confirmText}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
```

- [ ] **Step 4: EmptyState**

```tsx
import { type ReactNode } from 'react'

interface Props {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-[var(--ghp-text-muted)] mb-3">{icon}</div>}
      <p className="text-base font-medium text-[var(--ghp-text)]">{title}</p>
      {description && <p className="text-sm text-[var(--ghp-text-muted)] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
```

- [ ] **Step 5: Compile + commit**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): SegmentedControl, CalculatedCell, ConfirmDialog, EmptyState"
```

---

### Task 23: StickyAnchorNav with scroll-spy

**Files:**
- Create: `ghp-ui/src/components/StickyAnchorNav.tsx`

- [ ] **Step 1: Create**

```tsx
import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

interface Anchor {
  id: string
  label: string
}

interface Props {
  anchors: Anchor[]
  className?: string
}

export function StickyAnchorNav({ anchors, className }: Props) {
  const [active, setActive] = useState(anchors[0]?.id)

  useEffect(() => {
    const observers: IntersectionObserver[] = []
    anchors.forEach((a) => {
      const el = document.getElementById(a.id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(a.id)
        },
        { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [anchors])

  return (
    <nav className={cn('hidden lg:block sticky top-20 self-start w-48', className)} aria-label="Section nav">
      <ul className="border-l border-[var(--ghp-border)]">
        {anchors.map((a) => {
          const isActive = a.id === active
          return (
            <li key={a.id}>
              <a
                href={`#${a.id}`}
                className={cn(
                  '-ml-px block pl-4 py-1.5 text-sm border-l-2 transition-colors',
                  isActive
                    ? 'border-[var(--ghp-gold-500)] text-[var(--ghp-text)] font-medium'
                    : 'border-transparent text-[var(--ghp-text-muted)] hover:text-[var(--ghp-text)]'
                )}
              >
                {a.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): StickyAnchorNav with IntersectionObserver scroll-spy"
```

---

## Phase E — App shell + Shipments list + BC picker

### Task 24: AppShell with Sidebar and Topbar

**Files:**
- Create: `ghp-ui/src/components/AppShell.tsx`, `ghp-ui/src/components/Sidebar.tsx`, `ghp-ui/src/components/Topbar.tsx`

- [ ] **Step 1: Sidebar**

```tsx
import { NavLink } from 'react-router-dom'
import { Package, LayoutDashboard, User, Building2, Users, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { L } from '@/i18n/labels'
import { cn } from '@/lib/cn'
import { db } from '@/mocks/db'

interface Item { to: string; icon: React.ReactNode; labelKey: keyof typeof L }

const supplierItems: Item[] = [
  { to: '/dashboard',       icon: <LayoutDashboard size={18} />, labelKey: 'navDashboard' },
  { to: '/shipments',       icon: <Package size={18} />,         labelKey: 'navShipments' },
  { to: '/profile',         icon: <User size={18} />,            labelKey: 'navProfile' },
]

const adminItems: Item[] = [
  { to: '/admin/suppliers', icon: <Building2 size={18} />, labelKey: 'navSuppliers' },
  { to: '/admin/users',     icon: <Users size={18} />,     labelKey: 'navUsers' },
]

const STORAGE_KEY = 'ghp-sidebar-collapsed'

export function Sidebar() {
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem(STORAGE_KEY) === '1')
  useEffect(() => { localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0') }, [collapsed])

  const isAdmin = db.users.find((u) => u.id === db.currentUserId)?.isAdmin ?? false

  return (
    <aside className={cn('bg-[var(--ghp-navy-900)] text-white flex flex-col transition-[width]', collapsed ? 'w-16' : 'w-60')}>
      <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
        {!collapsed && <span className="font-semibold tracking-wide">GHP</span>}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-white/70 hover:text-white"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5">
        {supplierItems.map((it) => <NavItem key={it.to} item={it} collapsed={collapsed} />)}
        {isAdmin && (
          <>
            <div className={cn('mt-4 mb-1 px-2 text-[10px] uppercase text-white/50 tracking-wider', collapsed && 'sr-only')}>
              {L.navAdmin.zh} / {L.navAdmin.en}
            </div>
            {adminItems.map((it) => <NavItem key={it.to} item={it} collapsed={collapsed} />)}
          </>
        )}
      </nav>
    </aside>
  )
}

function NavItem({ item, collapsed }: { item: Item; collapsed: boolean }) {
  const l = L[item.labelKey]
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-3 px-3 h-9 rounded text-sm transition-colors',
          isActive
            ? 'bg-[var(--ghp-navy-950)] text-white'
            : 'text-white/80 hover:bg-[var(--ghp-navy-950)]/60 hover:text-white'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[var(--ghp-gold-500)] rounded-r" />}
          <span className="ml-1">{item.icon}</span>
          {!collapsed && <span className="truncate">{l.zh} / {l.en}</span>}
        </>
      )}
    </NavLink>
  )
}
```

- [ ] **Step 2: Topbar**

```tsx
import { db } from '@/mocks/db'

export function Topbar() {
  const user = db.users.find((u) => u.id === db.currentUserId)
  const supplier = db.suppliers.find((s) => s.id === user?.supplierId)
  return (
    <header className="h-14 bg-white border-b border-[var(--ghp-border)] flex items-center justify-between px-6">
      <div className="text-sm text-[var(--ghp-text-muted)]">
        <span className="font-medium text-[var(--ghp-text)]">{supplier?.companyName ?? 'GHP'}</span>
      </div>
      <div className="text-sm text-[var(--ghp-text-muted)]">
        {user?.contactName} ({user?.email})
      </div>
    </header>
  )
}
```

- [ ] **Step 3: AppShell**

```tsx
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  return (
    <div className="min-h-screen flex bg-[var(--ghp-surface)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Wire AppShell into routes**

Replace `ghp-ui/src/routes.tsx`:

```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-xl font-semibold">{name}</h1>
    <p className="text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
  </div>
)

export const router = createBrowserRouter([
  { path: '/login', element: <Placeholder name="Login" /> },
  { path: '/register', element: <Placeholder name="Register" /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/shipments" replace /> },
      { path: 'dashboard', element: <Placeholder name="Dashboard" /> },
      { path: 'shipments', element: <Placeholder name="Shipments" /> },
      { path: 'shipments/:id', element: <Placeholder name="Shipment" /> },
      { path: 'profile', element: <Placeholder name="Profile" /> },
      { path: 'admin/suppliers', element: <Placeholder name="Admin Suppliers" /> },
      { path: 'admin/users', element: <Placeholder name="Admin Users" /> },
    ],
  },
  // Print is intentionally outside AppShell (no chrome)
  { path: '/shipments/:id/print', element: <Placeholder name="Print" /> },
  { path: '*', element: <Placeholder name="Not Found" /> },
])
```

- [ ] **Step 5: Smoke test**

`npm run dev`. Visit `/`. Sidebar (navy) with three supplier items renders; topbar shows company + user; main shows placeholder. Toggle sidebar collapse — state persists on reload. Navigate between items.

- [ ] **Step 6: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): AppShell with collapsible Sidebar + Topbar"
```

---

### Task 25: ShipmentList page

**Files:**
- Create: `ghp-ui/src/features/shipment/ShipmentList.tsx`
- Modify: `ghp-ui/src/routes.tsx`

- [ ] **Step 1: Create the page**

```tsx
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Printer, FileText, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/StatusBadge'
import { EmptyState } from '@/components/EmptyState'
import { Card } from '@/components/Card'
import { useShipments } from '@/services/shipments'
import { ShipmentStatus, ShipmentStatusLabel, TransportMode, TransportModeLabel } from '@/domain/enums'
import { L, bi } from '@/i18n/labels'
import { cn } from '@/lib/cn'
import { BcOrderPickerDialog } from './BcOrderPickerDialog'

const STATUS_FILTERS: (ShipmentStatus | 'all')[] = ['all', ShipmentStatus.Draft, ShipmentStatus.Submitted, ShipmentStatus.Confirmed, ShipmentStatus.Posted]

export function ShipmentList() {
  const { data: shipments = [], isLoading } = useShipments()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all')
  const [pickerOpen, setPickerOpen] = useState(false)

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase()
    return shipments
      .filter((sh) => statusFilter === 'all' || sh.status === statusFilter)
      .filter((sh) =>
        s === '' ||
        sh.shipmentNo.toLowerCase().includes(s) ||
        sh.bcSalesOrderNo.toLowerCase().includes(s)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [shipments, search, statusFilter])

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold">{L.navShipments.zh} / {L.navShipments.en}</h1>
        </div>
        <Button variant="primary" onClick={() => setPickerOpen(true)}>
          <Plus size={16} /> {bi('newShipment')}
        </Button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ghp-text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`${L.searchShipment.zh} / ${L.searchShipment.en}`}
            className="pl-8"
          />
        </div>
        <div className="flex gap-1">
          {STATUS_FILTERS.map((f) => {
            const label = f === 'all' ? `${L.filterAll.zh} / ${L.filterAll.en}` : `${ShipmentStatusLabel[f].zh} / ${ShipmentStatusLabel[f].en}`
            return (
              <button
                key={String(f)}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'h-8 px-3 rounded-md text-xs border',
                  statusFilter === f
                    ? 'bg-[var(--ghp-navy-900)] text-white border-transparent'
                    : 'bg-white border-[var(--ghp-border)] text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]'
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="p-8 text-sm text-[var(--ghp-text-muted)]">Loading…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={32} />}
            title={`${L.emptyShipments.zh} / ${L.emptyShipments.en}`}
            action={
              <Button variant="primary" onClick={() => setPickerOpen(true)}>
                <Plus size={16} /> {bi('createFirst')}
              </Button>
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--ghp-border)] text-left text-[var(--ghp-text-muted)]">
              <tr>
                <th className="px-4 py-2.5 font-medium">{bi('shipmentNo')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('bcSalesOrderNo')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('invoiceDate')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('transport')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('status')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('updatedAt')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{bi('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sh) => (
                <tr key={String(sh.id)} className="border-b border-[var(--ghp-border)] last:border-0 hover:bg-[var(--ghp-row-hover)]">
                  <td className="px-4 py-2.5 font-medium tabular-nums">{sh.shipmentNo}</td>
                  <td className="px-4 py-2.5 tabular-nums">{sh.bcSalesOrderNo}</td>
                  <td className="px-4 py-2.5 tabular-nums">{sh.invoiceDate}</td>
                  <td className="px-4 py-2.5">{TransportModeLabel[sh.transportMode as TransportMode].en}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={sh.status} /></td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--ghp-text-muted)]">{sh.updatedAt.slice(0, 10)}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <Button asChild size="sm" variant="ghost">
                        <Link to={`/shipments/${sh.id}`}>{bi('open')}</Link>
                      </Button>
                      <Button asChild size="icon" variant="ghost" title={bi('print')}>
                        <Link to={`/shipments/${sh.id}/print`} target="_blank"><Printer size={14} /></Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <BcOrderPickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </div>
  )
}
```

- [ ] **Step 2: Wire route**

In `ghp-ui/src/routes.tsx`, replace the Shipments placeholder:

```tsx
{ path: 'shipments', element: <ShipmentList /> },
```

Add the import: `import { ShipmentList } from '@/features/shipment/ShipmentList'`

- [ ] **Step 3: Smoke test**

`npm run dev`. Visit `/shipments`. Table renders the 6 mocked shipments with status badges. Search box filters. Status chips filter. Click "+ 新增" — picker dialog will fail to import (next task).

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): ShipmentList page with search + status filter"
```

---

### Task 26: BcOrderPickerDialog

**Files:**
- Create: `ghp-ui/src/features/shipment/BcOrderPickerDialog.tsx`

- [ ] **Step 1: Create**

```tsx
import * as Dialog from '@radix-ui/react-dialog'
import { useNavigate } from 'react-router-dom'
import { useBcOrders } from '@/services/bcOrders'
import { useCreateShipment } from '@/services/shipments'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { L, bi } from '@/i18n/labels'
import { toast } from 'sonner'
import { useState } from 'react'

interface Props {
  open: boolean
  onClose: () => void
}

export function BcOrderPickerDialog({ open, onClose }: Props) {
  const { data: orders, isLoading, isError, refetch } = useBcOrders(open)
  const createMut = useCreateShipment()
  const navigate = useNavigate()
  const [creatingFor, setCreatingFor] = useState<string | null>(null)

  const handlePick = async (bcOrderNo: string) => {
    setCreatingFor(bcOrderNo)
    try {
      const created = await createMut.mutateAsync(bcOrderNo)
      onClose()
      navigate(`/shipments/${created.id}`)
    } catch (e) {
      toast.error(`${L.pickerError.zh} / ${L.pickerError.en}: ${(e as Error).message}`)
    } finally {
      setCreatingFor(null)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[680px] max-h-[80vh] bg-white rounded-lg shadow-xl flex flex-col">
          <div className="px-6 py-4 border-b border-[var(--ghp-border)]">
            <Dialog.Title className="text-base font-semibold">{bi('pickBcOrder')}</Dialog.Title>
          </div>
          <div className="flex-1 overflow-auto p-2">
            {isLoading && (
              <div className="space-y-2 p-4">
                {[0, 1, 2].map((i) => <div key={i} className="h-12 bg-[var(--ghp-row-hover)] rounded animate-pulse" />)}
                <p className="text-xs text-[var(--ghp-text-muted)] text-center mt-2">{bi('pickerLoading')}</p>
              </div>
            )}
            {isError && (
              <EmptyState
                title={`${L.pickerError.zh} / ${L.pickerError.en}`}
                action={<Button variant="secondary" onClick={() => refetch()}>{bi('retry')}</Button>}
              />
            )}
            {!isLoading && !isError && (orders?.length ?? 0) === 0 && (
              <EmptyState title={bi('bcOrderEmpty')} />
            )}
            {!isLoading && !isError && orders && orders.length > 0 && (
              <table className="w-full text-sm">
                <thead className="text-xs text-[var(--ghp-text-muted)]">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">{bi('bcSalesOrderNo')}</th>
                    <th className="px-3 py-2 text-left font-medium">Lines</th>
                    <th className="px-3 py-2 text-left font-medium">Total Qty</th>
                    <th className="px-3 py-2 text-left font-medium">{bi('shipTo')}</th>
                    <th className="px-3 py-2 text-right font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const totalQty = o.lines.reduce((a, l) => a + l.outstandingQty, 0)
                    return (
                      <tr key={o.bcSalesOrderNo} className="border-t border-[var(--ghp-border)]">
                        <td className="px-3 py-2 font-medium tabular-nums">{o.bcSalesOrderNo}</td>
                        <td className="px-3 py-2 tabular-nums">{o.lines.length}</td>
                        <td className="px-3 py-2 tabular-nums">{totalQty.toLocaleString()}</td>
                        <td className="px-3 py-2 text-[var(--ghp-text-muted)]">{o.shipTo.company}</td>
                        <td className="px-3 py-2 text-right">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={creatingFor !== null}
                            onClick={() => handlePick(o.bcSalesOrderNo)}
                          >
                            {creatingFor === o.bcSalesOrderNo ? '…' : bi('createShipment')}
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div className="px-6 py-3 border-t border-[var(--ghp-border)] flex justify-end">
            <Button variant="secondary" onClick={onClose}>{bi('cancel')}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
```

- [ ] **Step 2: Smoke test**

`npm run dev`. From `/shipments` click "+ 新增". Dialog opens, shows skeleton then 3 BC orders. Click "建立出貨單" on one — dialog closes, toast shows, navigates to `/shipments/<newId>` (which still shows placeholder). New shipment appears at top of list when you go back.

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): BcOrderPickerDialog with lazy fetch + creates Draft"
```

---

## Phase F — ShipmentForm

### Task 27: Zod schema + form types

**Files:**
- Create: `ghp-ui/src/features/shipment/schema.ts`
- Modify: `ghp-ui/package.json` (add zod, react-hook-form, @hookform/resolvers)

- [ ] **Step 1: Install form deps**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm install react-hook-form zod @hookform/resolvers
```

- [ ] **Step 2: Create `schema.ts`**

```ts
import { z } from 'zod'
import { ShipmentStatus, TransportMode, ShippingUom, PackingUom } from '@/domain/enums'

export const addressSchema = z.object({
  company: z.string().default(''),
  address: z.string().default(''),
  phone: z.string().nullable().default(null),
  contact: z.string().nullable().default(null),
  vatNo: z.string().nullable().default(null),
})

export const subLineSchema = z.object({
  id: z.union([z.string(), z.number()]),
  packingLineId: z.union([z.string(), z.number()]),
  sortOrder: z.number().int(),
  palletNo: z.string().min(1),
  cartonFrom: z.number().int().min(0).default(0),
  cartonTo: z.number().int().min(0).default(0),
  cartonQty: z.number().int().min(0).default(0),
  itemQtyPerCarton: z.number().int().min(0).default(0),
  nwPerCarton: z.number().min(0).default(0),
  gwPerCarton: z.number().min(0).default(0),
  measPerCarton: z.number().min(0).default(0),
  palletHeight: z.number().nullable().default(null),
  palletWidth: z.number().nullable().default(null),
  palletLength: z.number().nullable().default(null),
  totalPalletNw: z.number().default(0),
  totalPalletGw: z.number().default(0),
  totalPalletMeas: z.number().default(0),
})

export const lineSchema = z.object({
  id: z.union([z.string(), z.number()]),
  shipmentId: z.union([z.string(), z.number()]),
  sortOrder: z.number().int(),
  bcOrderLineNo: z.string(),
  itemNo: z.string().min(1),
  description: z.string().min(1),
  containerNo: z.string().nullable().default(null),
  shippingUom: z.nativeEnum(ShippingUom),
  shippingQty: z.number().min(0),
  packingUom: z.nativeEnum(PackingUom),
  qtyPerPackingUom: z.number().min(0),
  packingNwPerUom: z.number().nullable().default(null),
  cartonFrom: z.number().nullable().default(null),
  cartonTo: z.number().nullable().default(null),
  totalNw: z.number().nullable().default(null),
  totalGw: z.number().nullable().default(null),
  totalMeas: z.number().nullable().default(null),
  subLines: z.array(subLineSchema).default([]),
})

export const shipmentFormSchema = z.object({
  id: z.union([z.string(), z.number()]),
  shipmentNo: z.string(),
  supplierId: z.number(),
  bcSalesOrderNo: z.string(),
  invoiceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  transportMode: z.nativeEnum(TransportMode),
  vesselName: z.string().nullable().default(null),
  flightNo: z.string().nullable().default(null),
  flightRoute: z.string().nullable().default(null),
  onBoardDate: z.string().nullable().default(null),
  eta: z.string().nullable().default(null),
  portOfDeparture: z.string().nullable().default(null),
  portOfDestination: z.string().nullable().default(null),
  mawbOrBlNo: z.string().nullable().default(null),
  shipTo: addressSchema,
  billTo: addressSchema,
  markContent: z.string().nullable().default(null),
  buyerPoNo: z.string().nullable().default(null),
  madeIn: z.string().nullable().default(null),
  status: z.nativeEnum(ShipmentStatus),
  packingLines: z.array(lineSchema).default([]),
})

export type ShipmentFormValues = z.infer<typeof shipmentFormSchema>
export type LineFormValues = z.infer<typeof lineSchema>
export type SubLineFormValues = z.infer<typeof subLineSchema>
```

- [ ] **Step 3: Compile + commit**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): Zod schemas + form value types"
```

---

### Task 28: ShipmentForm shell with sticky action bar + anchor nav

**Files:**
- Create: `ghp-ui/src/features/shipment/ShipmentForm.tsx`
- Modify: `ghp-ui/src/routes.tsx`

- [ ] **Step 1: Create the shell**

```tsx
import { useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/StatusBadge'
import { StickyAnchorNav } from '@/components/StickyAnchorNav'
import { useShipment, useUpdateShipment, useSubmitShipment } from '@/services/shipments'
import { ShipmentStatus } from '@/domain/enums'
import { shipmentFormSchema, type ShipmentFormValues } from './schema'
import { L, bi } from '@/i18n/labels'
import { HeaderSection } from './sections/HeaderSection'
import { AddressSection } from './sections/AddressSection'
import { MarkSection } from './sections/MarkSection'
import { PackingSection } from './sections/PackingSection'

const ANCHORS = [
  { id: 'sec-header',  label: `${L.sectionHeader.zh} / ${L.sectionHeader.en}` },
  { id: 'sec-address', label: `${L.sectionAddress.zh} / ${L.sectionAddress.en}` },
  { id: 'sec-mark',    label: `${L.sectionMark.zh} / ${L.sectionMark.en}` },
  { id: 'sec-packing', label: `${L.sectionPacking.zh} / ${L.sectionPacking.en}` },
]

export function ShipmentForm() {
  const { id } = useParams<{ id: string }>()
  const { data: shipment, isLoading } = useShipment(id)
  const updateMut = useUpdateShipment()
  const submitMut = useSubmitShipment()
  const navigate = useNavigate()

  const form = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentFormSchema),
    mode: 'onBlur',
    defaultValues: undefined,
  })

  useEffect(() => {
    if (shipment) form.reset(shipment as unknown as ShipmentFormValues)
  }, [shipment, form])

  if (isLoading || !shipment) {
    return <div className="p-8 text-sm text-[var(--ghp-text-muted)]">Loading…</div>
  }

  const readOnly = shipment.status !== ShipmentStatus.Draft

  const handleSaveDraft = form.handleSubmit(async (values) => {
    await updateMut.mutateAsync({ id: shipment.id, patch: values })
    toast.success(bi('draftSaved'))
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateMut.mutateAsync({ id: shipment.id, patch: values })
    await submitMut.mutateAsync(shipment.id)
    toast.success(bi('submitted'))
  })

  return (
    <FormProvider {...form}>
      <div className="sticky top-0 z-30 bg-white border-b border-[var(--ghp-border)]">
        <div className="max-w-[1200px] mx-auto h-14 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link to="/shipments"><ChevronLeft size={14} /> {bi('back')}</Link>
            </Button>
            <span className="font-semibold tabular-nums">{shipment.shipmentNo}</span>
            <StatusBadge status={shipment.status} />
          </div>
          <div className="flex items-center gap-2">
            {!readOnly && (
              <>
                <Button variant="secondary" onClick={handleSaveDraft} disabled={updateMut.isPending}>
                  {bi('saveDraft')}
                </Button>
                <Button variant="primary" onClick={handleSubmit} disabled={updateMut.isPending || submitMut.isPending}>
                  {bi('submit')}
                </Button>
              </>
            )}
            <Button asChild variant="secondary" size="icon" title={bi('print')}>
              <Link to={`/shipments/${shipment.id}/print`} target="_blank"><Printer size={14} /></Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[1fr_12rem] gap-6">
        <div className="space-y-5">
          <HeaderSection readOnly={readOnly} />
          <AddressSection readOnly={readOnly} />
          <MarkSection readOnly={readOnly} />
          <PackingSection readOnly={readOnly} />
        </div>
        <StickyAnchorNav anchors={ANCHORS} />
      </div>
    </FormProvider>
  )
}
```

- [ ] **Step 2: Wire route**

In `ghp-ui/src/routes.tsx`, replace the Shipment placeholder with `<ShipmentForm />` (import it). The `/shipments/:id` line becomes:

```tsx
{ path: 'shipments/:id', element: <ShipmentForm /> },
```

(Sections imports will fail to compile until the next four tasks land. That's expected.)

- [ ] **Step 3: Skip compile until next tasks; commit shell only**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/src/features/shipment/ShipmentForm.tsx && git commit -m "feat(shipment): ShipmentForm shell (sections wired but not yet implemented)"
```

---

### Task 29: HeaderSection

**Files:**
- Create: `ghp-ui/src/features/shipment/sections/HeaderSection.tsx`

- [ ] **Step 1: Create**

```tsx
import { Controller, useFormContext } from 'react-hook-form'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { BilingualLabel } from '@/components/BilingualLabel'
import { SegmentedControl } from '@/components/SegmentedControl'
import { Input } from '@/components/ui/input'
import { TransportMode, TransportModeLabel } from '@/domain/enums'
import { L } from '@/i18n/labels'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

const TRANSPORT_OPTIONS = [
  { value: TransportMode.AIR,   label: TransportModeLabel[TransportMode.AIR].en },
  { value: TransportMode.SEA,   label: TransportModeLabel[TransportMode.SEA].en },
  { value: TransportMode.TRUCK, label: TransportModeLabel[TransportMode.TRUCK].en },
]

export function HeaderSection({ readOnly }: Props) {
  const { register, control, watch } = useFormContext<ShipmentFormValues>()
  const mode = watch('transportMode')

  return (
    <Card>
      <CardHeader anchorId="sec-header" title={`${L.sectionHeader.zh} / ${L.sectionHeader.en}`} />
      <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="bcSalesOrderNo">
          <Input value={watch('bcSalesOrderNo')} disabled />
        </Field>
        <Field label="shipmentNo">
          <Input value={watch('shipmentNo')} disabled />
        </Field>
        <Field label="invoiceDate">
          <Input type="date" disabled={readOnly} {...register('invoiceDate')} />
        </Field>
        <Field label="transportMode">
          <Controller
            control={control}
            name="transportMode"
            render={({ field }) => (
              <SegmentedControl
                value={field.value}
                options={TRANSPORT_OPTIONS}
                onChange={field.onChange}
                disabled={readOnly}
              />
            )}
          />
        </Field>

        {mode === TransportMode.AIR && (
          <>
            <Field label="flightNo">       <Input disabled={readOnly} {...register('flightNo')} /></Field>
            <Field label="flightRoute">    <Input disabled={readOnly} {...register('flightRoute')} placeholder="TPE-AUH EY899/27JAN" /></Field>
          </>
        )}
        {mode === TransportMode.SEA && (
          <Field label="vesselName"><Input disabled={readOnly} {...register('vesselName')} /></Field>
        )}

        <Field label="onBoardDate"><Input type="date" disabled={readOnly} {...register('onBoardDate')} /></Field>
        <Field label="eta">        <Input type="date" disabled={readOnly} {...register('eta')} /></Field>
        <Field label="portOfDeparture">  <Input disabled={readOnly} {...register('portOfDeparture')} /></Field>
        <Field label="portOfDestination"><Input disabled={readOnly} {...register('portOfDestination')} /></Field>
        <Field label="mawbOrBlNo">       <Input disabled={readOnly} {...register('mawbOrBlNo')} /></Field>
      </CardBody>
    </Card>
  )
}

function Field({ label, children }: { label: keyof typeof L; children: React.ReactNode }) {
  return (
    <div>
      <BilingualLabel k={label} className="mb-1" />
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Smoke test (when other sections exist) — skip for now**

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): HeaderSection with transport-conditional fields"
```

---

### Task 30: AddressSection (Ship To / Bill To)

**Files:**
- Create: `ghp-ui/src/features/shipment/sections/AddressSection.tsx`, `ghp-ui/src/features/shipment/components/AddressBlock.tsx`

- [ ] **Step 1: AddressBlock**

```tsx
import { useFormContext } from 'react-hook-form'
import { BilingualLabel } from '@/components/BilingualLabel'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ShipmentFormValues } from '../schema'
import type { LabelKey } from '@/i18n/labels'

interface Props {
  prefix: 'shipTo' | 'billTo'
  titleKey: LabelKey
  readOnly: boolean
}

export function AddressBlock({ prefix, titleKey, readOnly }: Props) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <div>
      <BilingualLabel k={titleKey} className="mb-2 text-sm font-semibold" />
      <div className="space-y-3">
        <Input disabled={readOnly} placeholder="Company" {...register(`${prefix}.company`)} />
        <Textarea disabled={readOnly} placeholder="Address" rows={3} {...register(`${prefix}.address`)} />
        <div className="grid grid-cols-2 gap-3">
          <Input disabled={readOnly} placeholder="Phone" {...register(`${prefix}.phone`)} />
          <Input disabled={readOnly} placeholder="Contact" {...register(`${prefix}.contact`)} />
        </div>
        <Input disabled={readOnly} placeholder="VAT No." {...register(`${prefix}.vatNo`)} />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: AddressSection**

```tsx
import { Card, CardHeader, CardBody } from '@/components/Card'
import { L } from '@/i18n/labels'
import { AddressBlock } from '../components/AddressBlock'

interface Props { readOnly: boolean }

export function AddressSection({ readOnly }: Props) {
  return (
    <Card>
      <CardHeader anchorId="sec-address" title={`${L.sectionAddress.zh} / ${L.sectionAddress.en}`} />
      <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AddressBlock prefix="shipTo" titleKey="shipTo" readOnly={readOnly} />
        <AddressBlock prefix="billTo" titleKey="billTo" readOnly={readOnly} />
      </CardBody>
    </Card>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): AddressSection with Ship To + Bill To blocks"
```

---

### Task 31: MarkSection

**Files:**
- Create: `ghp-ui/src/features/shipment/sections/MarkSection.tsx`

- [ ] **Step 1: Create**

```tsx
import { useFormContext } from 'react-hook-form'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { BilingualLabel } from '@/components/BilingualLabel'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { L } from '@/i18n/labels'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

export function MarkSection({ readOnly }: Props) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <Card>
      <CardHeader anchorId="sec-mark" title={`${L.sectionMark.zh} / ${L.sectionMark.en}`} />
      <CardBody className="space-y-4">
        <div>
          <BilingualLabel k="markContent" className="mb-1" />
          <Textarea
            rows={6}
            disabled={readOnly}
            placeholder="AMTROL-ALFA&#10;PO# 178201&#10;C/NO. 1-127&#10;MADE IN TAIWAN"
            {...register('markContent')}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <BilingualLabel k="buyerPoNo" className="mb-1" />
            <Input disabled={readOnly} {...register('buyerPoNo')} />
          </div>
          <div>
            <BilingualLabel k="madeIn" className="mb-1" />
            <Input disabled={readOnly} {...register('madeIn')} />
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): MarkSection (mark content + buyer PO + made in)"
```

---

### Task 32: PalletSubTable with auto-calc

**Files:**
- Create: `ghp-ui/src/features/shipment/components/PalletSubTable.tsx`

- [ ] **Step 1: Create**

```tsx
import { useEffect } from 'react'
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CalculatedCell } from '@/components/CalculatedCell'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { calcSubLineDerived } from '@/domain/calc'
import { bi, L } from '@/i18n/labels'
import { useState } from 'react'
import type { ShipmentFormValues } from '../schema'

interface Props {
  lineIndex: number
  readOnly: boolean
}

export function PalletSubTable({ lineIndex, readOnly }: Props) {
  const { control, register, setValue } = useFormContext<ShipmentFormValues>()
  const { fields, append, remove } = useFieldArray({
    control,
    name: `packingLines.${lineIndex}.subLines`,
  })

  const subLines = useWatch({
    control,
    name: `packingLines.${lineIndex}.subLines`,
  })

  // Auto-calc derived fields whenever inputs change
  useEffect(() => {
    if (!subLines) return
    subLines.forEach((s, idx) => {
      const out = calcSubLineDerived({
        cartonFrom: s.cartonFrom,
        cartonQty: s.cartonQty,
        nwPerCarton: s.nwPerCarton,
        gwPerCarton: s.gwPerCarton,
        measPerCarton: s.measPerCarton,
      })
      const path = `packingLines.${lineIndex}.subLines.${idx}` as const
      if (s.cartonTo !== out.cartonTo)             setValue(`${path}.cartonTo`, out.cartonTo, { shouldDirty: false })
      if (s.totalPalletNw !== out.totalPalletNw)   setValue(`${path}.totalPalletNw`, out.totalPalletNw, { shouldDirty: false })
      if (s.totalPalletGw !== out.totalPalletGw)   setValue(`${path}.totalPalletGw`, out.totalPalletGw, { shouldDirty: false })
      if (s.totalPalletMeas !== out.totalPalletMeas) setValue(`${path}.totalPalletMeas`, out.totalPalletMeas, { shouldDirty: false })
    })
  }, [subLines, lineIndex, setValue])

  const [pendingDelete, setPendingDelete] = useState<number | null>(null)

  const handleAdd = () => {
    const nextSort = fields.length
    append({
      id: `new-${Date.now()}`,
      packingLineId: 'temp',
      sortOrder: nextSort,
      palletNo: `PAL${String(nextSort + 1).padStart(2, '0')}`,
      cartonFrom: 0,
      cartonTo: 0,
      cartonQty: 0,
      itemQtyPerCarton: 0,
      nwPerCarton: 0,
      gwPerCarton: 0,
      measPerCarton: 0,
      palletHeight: null,
      palletWidth: null,
      palletLength: null,
      totalPalletNw: 0,
      totalPalletGw: 0,
      totalPalletMeas: 0,
    })
  }

  return (
    <div className="border-t border-[var(--ghp-border)] pt-3">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="text-[var(--ghp-text-muted)]">
            <tr>
              <th className="px-2 py-1.5 text-left font-medium">{bi('palletNo')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonFrom')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonTo')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonQty')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('itemQtyPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('nwPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('gwPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('measPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">H</th>
              <th className="px-2 py-1.5 text-left font-medium">W</th>
              <th className="px-2 py-1.5 text-left font-medium">L</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletNw')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletGw')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletMeas')}</th>
              <th className="px-2 py-1.5"></th>
            </tr>
          </thead>
          <tbody>
            {fields.map((f, idx) => (
              <tr key={f.id} className="border-t border-[var(--ghp-border)]">
                <td className="px-2 py-1"><Input className="h-8" disabled={readOnly} {...register(`packingLines.${lineIndex}.subLines.${idx}.palletNo`)} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.cartonFrom`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.cartonTo`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.cartonQty`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.itemQtyPerCarton`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.nwPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.gwPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.measPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletHeight`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletWidth`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletLength`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletNw`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletGw`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletMeas`} /></td>
                <td className="px-2 py-1">
                  {!readOnly && (
                    <button
                      type="button"
                      className="text-[var(--ghp-text-muted)] hover:text-[var(--ghp-error)]"
                      onClick={() => setPendingDelete(idx)}
                      aria-label="delete pallet"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <div className="pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={handleAdd}>
            <Plus size={14} /> {bi('addPallet')}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete pallet?"
        description="This pallet sub-line will be removed from the packing list."
        confirmText={`${L.delete.zh} / ${L.delete.en}`}
        cancelText={`${L.cancel.zh} / ${L.cancel.en}`}
        destructive
        onConfirm={() => { if (pendingDelete !== null) remove(pendingDelete); setPendingDelete(null) }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

function NumInput({ name, disabled, step, allowNull }: { name: string; disabled?: boolean; step?: string; allowNull?: boolean }) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <Input
      type="number"
      step={step}
      disabled={disabled}
      className="h-8 text-xs tabular-nums"
      {...register(name as never, {
        setValueAs: (v: string) => {
          if (v === '' || v == null) return allowNull ? null : 0
          return Number(v)
        },
      })}
    />
  )
}

function CalcWatch({ name }: { name: string }) {
  const { control } = useFormContext<ShipmentFormValues>()
  const v = useWatch({ control, name: name as never })
  return <CalculatedCell value={typeof v === 'number' ? v : null} className="h-8 text-xs" />
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): PalletSubTable with auto-calc via useWatch"
```

---

### Task 33: AccordionLineCard

**Files:**
- Create: `ghp-ui/src/features/shipment/components/AccordionLineCard.tsx`

- [ ] **Step 1: Create**

```tsx
import { useEffect, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BilingualLabel } from '@/components/BilingualLabel'
import { CalculatedCell } from '@/components/CalculatedCell'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { SegmentedControl } from '@/components/SegmentedControl'
import { ShippingUom, ShippingUomLabel, PackingUom, PackingUomLabel } from '@/domain/enums'
import { calcLineDerived } from '@/domain/calc'
import { L, bi } from '@/i18n/labels'
import { cn } from '@/lib/cn'
import { PalletSubTable } from './PalletSubTable'
import type { ShipmentFormValues } from '../schema'

interface Props {
  index: number
  readOnly: boolean
  onDelete: () => void
}

export function AccordionLineCard({ index, readOnly, onDelete }: Props) {
  const { register, control, setValue } = useFormContext<ShipmentFormValues>()
  const [open, setOpen] = useState(true)
  const [confirmDel, setConfirmDel] = useState(false)

  const line = useWatch({ control, name: `packingLines.${index}` })

  // Auto-recalc line totals from sub-lines
  useEffect(() => {
    if (!line) return
    const out = calcLineDerived({ subLines: line.subLines.map((s) => ({
      cartonFrom: s.cartonFrom,
      cartonTo: s.cartonTo,
      totalPalletNw: s.totalPalletNw,
      totalPalletGw: s.totalPalletGw,
      totalPalletMeas: s.totalPalletMeas,
    })) })
    if (line.cartonFrom !== out.cartonFrom) setValue(`packingLines.${index}.cartonFrom`, out.cartonFrom, { shouldDirty: false })
    if (line.cartonTo !== out.cartonTo)     setValue(`packingLines.${index}.cartonTo`, out.cartonTo, { shouldDirty: false })
    if (line.totalNw !== out.totalNw)       setValue(`packingLines.${index}.totalNw`, out.totalNw, { shouldDirty: false })
    if (line.totalGw !== out.totalGw)       setValue(`packingLines.${index}.totalGw`, out.totalGw, { shouldDirty: false })
    if (line.totalMeas !== out.totalMeas)   setValue(`packingLines.${index}.totalMeas`, out.totalMeas, { shouldDirty: false })
  }, [line, index, setValue])

  return (
    <div className="bg-[var(--ghp-card)] border border-[var(--ghp-border)] rounded-lg">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        {open ? <ChevronDown size={16} className="shrink-0 text-[var(--ghp-text-muted)]" /> : <ChevronRight size={16} className="shrink-0 text-[var(--ghp-text-muted)]" />}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">
            <span className="tabular-nums">{line?.itemNo || '—'}</span>
            <span className="text-[var(--ghp-text-muted)] ml-2">{line?.description || ''}</span>
          </div>
          <div className="text-xs text-[var(--ghp-text-muted)] tabular-nums">
            C/NO {line?.cartonFrom ?? '—'}-{line?.cartonTo ?? '—'} · NW {line?.totalNw ?? '—'} · GW {line?.totalGw ?? '—'} · Meas {line?.totalMeas ?? '—'}
          </div>
        </div>
        {!readOnly && (
          <span
            className="p-1.5 text-[var(--ghp-text-muted)] hover:text-[var(--ghp-error)]"
            onClick={(e) => { e.stopPropagation(); setConfirmDel(true) }}
            role="button"
            aria-label="delete line"
          >
            <Trash2 size={14} />
          </span>
        )}
      </button>

      <div className={cn('border-t border-[var(--ghp-border)]', !open && 'hidden')}>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="itemNo">     <Input disabled={readOnly} {...register(`packingLines.${index}.itemNo`)} /></Field>
          <Field label="description"><Input disabled={readOnly} {...register(`packingLines.${index}.description`)} /></Field>
          <Field label="containerNo"><Input disabled={readOnly} {...register(`packingLines.${index}.containerNo`)} /></Field>

          <Field label="shippingUom">
            <SegmentedControl
              value={line?.shippingUom ?? ShippingUom.PCS}
              options={[ShippingUom.PAL, ShippingUom.CTN, ShippingUom.PCS].map((v) => ({ value: v, label: ShippingUomLabel[v] }))}
              onChange={(v) => setValue(`packingLines.${index}.shippingUom`, v)}
              disabled={readOnly}
            />
          </Field>
          <Field label="shippingQty">
            <Input type="number" disabled={readOnly} {...register(`packingLines.${index}.shippingQty`, { valueAsNumber: true })} />
          </Field>

          <Field label="packingUom">
            <SegmentedControl
              value={line?.packingUom ?? PackingUom.CTN}
              options={[PackingUom.CTN, PackingUom.PCS].map((v) => ({ value: v, label: PackingUomLabel[v] }))}
              onChange={(v) => setValue(`packingLines.${index}.packingUom`, v)}
              disabled={readOnly}
            />
          </Field>
          <Field label="qtyPerPackingUom">
            <Input type="number" disabled={readOnly} {...register(`packingLines.${index}.qtyPerPackingUom`, { valueAsNumber: true })} />
          </Field>
          <Field label="packingNwPerUom">
            <Input
              type="number"
              step="0.01"
              disabled={readOnly}
              {...register(`packingLines.${index}.packingNwPerUom`, {
                setValueAs: (v: string) => v === '' || v == null ? null : Number(v),
              })}
            />
          </Field>
          <Field label="cartonRange"><CalculatedCell value={line?.cartonFrom != null ? `${line.cartonFrom}-${line.cartonTo}` : '—'} /></Field>
          <Field label="totalNw">  <CalculatedCell value={line?.totalNw} /></Field>
          <Field label="totalGw">  <CalculatedCell value={line?.totalGw} /></Field>
          <Field label="totalMeas"><CalculatedCell value={line?.totalMeas} /></Field>
        </div>

        <div className="px-4 pb-4">
          <PalletSubTable lineIndex={index} readOnly={readOnly} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDel}
        title="Delete packing line?"
        description="This line and all its pallet sub-lines will be removed."
        confirmText={`${L.delete.zh} / ${L.delete.en}`}
        cancelText={`${L.cancel.zh} / ${L.cancel.en}`}
        destructive
        onConfirm={() => { onDelete(); setConfirmDel(false) }}
        onCancel={() => setConfirmDel(false)}
      />
    </div>
  )
}

function Field({ label, children }: { label: keyof typeof L; children: React.ReactNode }) {
  return (
    <div>
      <BilingualLabel k={label} className="mb-1" />
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): AccordionLineCard with line-level auto-calc"
```

---

### Task 34: PackingSection

**Files:**
- Create: `ghp-ui/src/features/shipment/sections/PackingSection.tsx`

- [ ] **Step 1: Create**

```tsx
import { useFieldArray, useFormContext } from 'react-hook-form'
import { Plus } from 'lucide-react'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { L, bi } from '@/i18n/labels'
import { ShippingUom, PackingUom } from '@/domain/enums'
import { AccordionLineCard } from '../components/AccordionLineCard'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

export function PackingSection({ readOnly }: Props) {
  const { control, watch } = useFormContext<ShipmentFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'packingLines' })
  const shipmentId = watch('id')

  const handleAdd = () => {
    append({
      id: `new-line-${Date.now()}`,
      shipmentId,
      sortOrder: fields.length,
      bcOrderLineNo: '',
      itemNo: '',
      description: '',
      containerNo: null,
      shippingUom: ShippingUom.PCS,
      shippingQty: 0,
      packingUom: PackingUom.CTN,
      qtyPerPackingUom: 0,
      packingNwPerUom: null,
      cartonFrom: null,
      cartonTo: null,
      totalNw: null,
      totalGw: null,
      totalMeas: null,
      subLines: [],
    })
  }

  return (
    <Card>
      <CardHeader anchorId="sec-packing" title={`${L.sectionPacking.zh} / ${L.sectionPacking.en}`} />
      <CardBody className="space-y-3">
        {fields.length === 0 && <p className="text-sm text-[var(--ghp-text-muted)]">No packing lines yet.</p>}
        {fields.map((f, idx) => (
          <AccordionLineCard key={f.id} index={idx} readOnly={readOnly} onDelete={() => remove(idx)} />
        ))}
        {!readOnly && (
          <Button type="button" variant="secondary" onClick={handleAdd} className="w-full">
            <Plus size={14} /> {bi('addPackingLine')}
          </Button>
        )}
      </CardBody>
    </Card>
  )
}
```

- [ ] **Step 2: Compile**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit
```

Expected: no errors. (If errors point to missing imports in `ShipmentForm.tsx`, fix them — sections should now all exist.)

- [ ] **Step 3: Smoke test**

`npm run dev`. Visit `/shipments/4` (Draft fixture with one packing line). Form renders all 4 sections. Expand the accordion: line fields editable, pallet sub-table shows 1 row. Edit `cartonQty` → `cartonTo` and totals update live. Add a pallet → it appears with auto-numbered PalletNo. Click "Save Draft" → toast appears. Click "Submit" → status flips to Submitted, form re-renders read-only.

Visit `/shipments/1` (Posted fixture) — read-only mode, all inputs disabled, only Print button visible.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(shipment): PackingSection with add/remove lines"
```

---

## Phase G — Print view

### Task 35: Print stylesheet

**Files:**
- Create: `ghp-ui/src/features/shipment/print/print.css`

- [ ] **Step 1: Create**

```css
.ghp-print {
  --print-border: #000;
  font-family: "Times New Roman", Times, serif;
  font-size: 10pt;
  color: #000;
  background: #fff;
  padding: 12mm 10mm;
  max-width: 210mm;
  margin: 0 auto;
  line-height: 1.25;
}

.ghp-print h1 {
  font-size: 14pt;
  font-weight: 700;
  text-align: center;
  letter-spacing: 0.04em;
}

.ghp-print table {
  width: 100%;
  border-collapse: collapse;
}

.ghp-print th, .ghp-print td {
  border: 1px solid var(--print-border);
  padding: 4px 6px;
  vertical-align: top;
  text-align: left;
}

.ghp-print th {
  background: #f4f4f4;
  font-weight: 600;
  text-align: center;
}

.ghp-print .pallet-row td {
  font-weight: 700;
  background: #fafafa;
}

.ghp-print .pallet-meta {
  color: #b00;
  font-weight: 600;
}

.ghp-print .composition {
  font-style: italic;
  color: #444;
}

.ghp-print .group {
  page-break-inside: avoid;
}

@media print {
  body { background: #fff; }
  .ghp-print { padding: 0; }
  @page { size: A4 portrait; margin: 12mm 10mm; }
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(print): print stylesheet (A4 portrait, page-break rules)"
```

---

### Task 36: PrintView component

**Files:**
- Create: `ghp-ui/src/features/shipment/print/PrintView.tsx`
- Modify: `ghp-ui/src/routes.tsx`

- [ ] **Step 1: Create**

```tsx
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useShipment } from '@/services/shipments'
import { TransportMode } from '@/domain/enums'
import type { ShipmentDto, PackingLineDto, PackingSubLineDto } from '@/services/types'
import './print.css'

const SENDER = {
  name: 'Grand Hall Enterprise Co., Ltd.',
  addr1: '9th Fl., No. 298, Rueiguang Rd.,',
  addr2: 'Neihu, Taipei, 114063, Taiwan',
  phone: 'TEL: 886-2-26591119  FAX: 886-2-26591060',
}

export function PrintView() {
  const { id } = useParams<{ id: string }>()
  const { data: shipment, isLoading } = useShipment(id)

  useEffect(() => {
    if (shipment) document.title = `Packing List ${shipment.shipmentNo}`
  }, [shipment])

  if (isLoading || !shipment) return <div className="p-6">Loading…</div>

  const totals = computeTotals(shipment.packingLines)

  return (
    <div className="ghp-print">
      <table>
        <tbody>
          <tr>
            <td style={{ width: '60%', border: 'none' }}>
              <strong>{SENDER.name}</strong><br />
              {SENDER.addr1}<br />
              {SENDER.addr2}<br />
              {SENDER.phone}
            </td>
            <td style={{ border: 'none', textAlign: 'right' }}>
              <h1>PACKING/WEIGHT LIST</h1>
              <div>INVOICE NO.: <strong>{shipment.shipmentNo}</strong></div>
              <div>DATE: {shipment.invoiceDate}</div>
              <div>PAGE: 1</div>
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ marginTop: '6px' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }}>
              <strong>SHIP TO:</strong><br />
              <strong>{shipment.shipTo.company}</strong><br />
              {shipment.shipTo.address?.split('\n').map((l, i) => <div key={i}>{l}</div>)}
              {shipment.shipTo.phone && <div>TEL: {shipment.shipTo.phone}</div>}
              {shipment.shipTo.contact && <div>ATTN: {shipment.shipTo.contact}</div>}
            </td>
            <td>
              <strong>VESSEL NAME: </strong>{vesselLabel(shipment)}<br />
              {shipment.portOfDeparture && <>SHIPMENT FROM: {shipment.portOfDeparture}<br /></>}
              {shipment.onBoardDate && <>ON BOARD DATE: {shipment.onBoardDate}<br /></>}
              {shipment.portOfDestination && <>TO: {shipment.portOfDestination}<br /></>}
              {shipment.eta && <>ETA: {shipment.eta}</>}
            </td>
          </tr>
          <tr>
            <td>
              <strong>MAIN MARK:</strong>
              <pre style={{ font: 'inherit', whiteSpace: 'pre-wrap', margin: 0 }}>
                {shipment.markContent ?? ''}
              </pre>
              {shipment.mawbOrBlNo && <div>MAWB: {shipment.mawbOrBlNo}</div>}
              {shipment.flightRoute && <div>{shipment.flightRoute}</div>}
            </td>
            <td>
              <strong>BILL TO:</strong><br />
              <strong>{shipment.billTo.company}</strong><br />
              {shipment.billTo.address?.split('\n').map((l, i) => <div key={i}>{l}</div>)}
              {shipment.billTo.vatNo && <div>VAT {shipment.billTo.vatNo}</div>}
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ marginTop: '6px' }}>
        <thead>
          <tr>
            <th>PACKING No.</th>
            <th>DESCRIPTION</th>
            <th>Quantity</th>
            <th>N.W.(KGS)</th>
            <th>G.W.(KGS)</th>
            <th>Meas.(CUFT)</th>
          </tr>
        </thead>
        <tbody>
          {shipment.packingLines.flatMap((line) => renderLineGroup(line))}
          <tr>
            <td colSpan={2}><strong>{totals.totalCartons} CARTONS</strong></td>
            <td className="tabular-nums"><strong>{totals.totalQty.toLocaleString()} PCS</strong></td>
            <td className="tabular-nums"><strong>{totals.totalNw.toFixed(2)}</strong></td>
            <td className="tabular-nums"><strong>{totals.totalGw.toFixed(2)}</strong></td>
            <td className="tabular-nums"><strong>{totals.totalMeas.toFixed(2)}</strong></td>
          </tr>
          <tr>
            <td colSpan={6}>TOTAL: {totals.totalPallets} PLT = ({totals.totalCartons} CTNS)</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function renderLineGroup(line: PackingLineDto): JSX.Element[] {
  const rows: JSX.Element[] = []
  line.subLines.forEach((sl, idx) => {
    rows.push(
      <tr key={`pal-${sl.id}`} className="pallet-row group">
        <td colSpan={6}>
          PALLET NO. {idx + 1} <span className="pallet-meta">
            ({sl.palletHeight ?? '?'}*{sl.palletWidth ?? '?'}*{sl.palletLength ?? '?'}CM)
          </span>
        </td>
      </tr>
    )
    rows.push(
      <tr key={`row-${sl.id}`} className="group">
        <td className="tabular-nums">{sl.cartonFrom}-{sl.cartonTo}</td>
        <td>
          <div><strong>{line.itemNo}</strong></div>
          <div>{line.description}</div>
          <div className="composition">
            @{sl.itemQtyPerCarton.toLocaleString()} PCS/@{sl.nwPerCarton}/@{sl.gwPerCarton}KGS/@{sl.measPerCarton}CUFT, {sl.cartonQty}CTN
          </div>
        </td>
        <td className="tabular-nums">{(sl.itemQtyPerCarton * sl.cartonQty).toLocaleString()} PCS</td>
        <td className="tabular-nums">{sl.totalPalletNw.toFixed(2)}</td>
        <td className="tabular-nums">{sl.totalPalletGw.toFixed(2)}</td>
        <td className="tabular-nums">{sl.totalPalletMeas.toFixed(2)}</td>
      </tr>
    )
  })
  return rows
}

function vesselLabel(s: ShipmentDto): string {
  if (s.transportMode === TransportMode.AIR) return 'BY AIR'
  if (s.transportMode === TransportMode.SEA) return s.vesselName ?? 'BY SEA'
  return 'BY TRUCK'
}

function computeTotals(lines: PackingLineDto[]) {
  let totalCartons = 0, totalQty = 0, totalNw = 0, totalGw = 0, totalMeas = 0, totalPallets = 0
  lines.forEach((line) => {
    line.subLines.forEach((sl: PackingSubLineDto) => {
      totalCartons += sl.cartonQty
      totalQty     += sl.itemQtyPerCarton * sl.cartonQty
      totalNw      += sl.totalPalletNw
      totalGw      += sl.totalPalletGw
      totalMeas    += sl.totalPalletMeas
      totalPallets += 1
    })
  })
  return { totalCartons, totalQty, totalNw, totalGw, totalMeas, totalPallets }
}
```

- [ ] **Step 2: Wire route**

In `ghp-ui/src/routes.tsx`, replace the Print placeholder with `<PrintView />`:

```tsx
{ path: '/shipments/:id/print', element: <PrintView /> },
```

Add the import: `import { PrintView } from '@/features/shipment/print/PrintView'`

- [ ] **Step 3: Smoke test**

`npm run dev`. Open `/shipments/1/print` (the GH26-0029 fixture). Page renders the Packing List layout: header, Ship To / Vessel two-column, Mark / Bill To two-column, then the items table grouped by PALLET with composition lines. 4 pallets visible. Totals row at the bottom. Use browser print preview to verify it fits A4.

- [ ] **Step 4: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(print): PrintView matching xlsx layout (header + 2x2 blocks + items table)"
```

---

## Phase H — Placeholder pages + smoke test

### Task 37: Placeholder pages for stubbed routes

**Files:**
- Create: `ghp-ui/src/features/auth/LoginPage.tsx`, `ghp-ui/src/features/auth/RegisterPage.tsx`, `ghp-ui/src/features/dashboard/DashboardPage.tsx`, `ghp-ui/src/features/profile/ProfilePage.tsx`, `ghp-ui/src/features/admin/AdminPlaceholder.tsx`
- Modify: `ghp-ui/src/routes.tsx`

- [ ] **Step 1: Create `LoginPage.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--ghp-navy-900)]">
      <div className="bg-white rounded-lg p-8 w-96 shadow-xl">
        <h1 className="text-xl font-semibold">登入 / Login</h1>
        <p className="text-sm text-[var(--ghp-text-muted)] mt-1">即將推出 / Coming soon</p>
        <div className="mt-6">
          <Button asChild variant="primary" className="w-full">
            <Link to="/shipments">繼續以 mock 使用者 / Continue as mock user</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `RegisterPage.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--ghp-navy-900)]">
      <div className="bg-white rounded-lg p-8 w-96 shadow-xl">
        <h1 className="text-xl font-semibold">註冊 / Register</h1>
        <p className="text-sm text-[var(--ghp-text-muted)] mt-1">即將推出 / Coming soon</p>
        <div className="mt-6">
          <Button asChild variant="secondary" className="w-full">
            <Link to="/login">返回登入 / Back to Login</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `DashboardPage.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { useShipments } from '@/services/shipments'
import { ShipmentStatus } from '@/domain/enums'

export function DashboardPage() {
  const { data: shipments = [] } = useShipments()
  const counts = {
    draft:     shipments.filter((s) => s.status === ShipmentStatus.Draft).length,
    submitted: shipments.filter((s) => s.status === ShipmentStatus.Submitted).length,
    confirmed: shipments.filter((s) => s.status === ShipmentStatus.Confirmed).length,
    posted:    shipments.filter((s) => s.status === ShipmentStatus.Posted).length,
  }
  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-semibold">儀表板 / Dashboard</h1>
      <p className="text-sm text-[var(--ghp-text-muted)] mt-1">歡迎回來 / Welcome back</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {([
          ['草稿 / Draft',     counts.draft,     '#6B7280'],
          ['已提交 / Submitted', counts.submitted, '#F59E0B'],
          ['已確認 / Confirmed', counts.confirmed, '#2563EB'],
          ['已過帳 / Posted',  counts.posted,    '#16A34A'],
        ] as const).map(([label, count, color]) => (
          <Card key={label}>
            <div className="p-5">
              <div className="text-sm text-[var(--ghp-text-muted)]">{label}</div>
              <div className="text-3xl font-semibold tabular-nums mt-1">{count}</div>
              <div className="h-0.5 w-12 mt-3" style={{ background: color }} />
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader title="出貨單管理 / Shipment Management" />
        <CardBody>
          <Button asChild variant="primary"><Link to="/shipments">前往出貨單 / Go to Shipments</Link></Button>
        </CardBody>
      </Card>
    </div>
  )
}
```

- [ ] **Step 4: Create `ProfilePage.tsx` and `AdminPlaceholder.tsx`**

`ProfilePage.tsx`:
```tsx
export function ProfilePage() {
  return (
    <div className="p-8 max-w-[800px] mx-auto">
      <h1 className="text-2xl font-semibold">個人設定 / Profile</h1>
      <p className="text-sm text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
    </div>
  )
}
```

`AdminPlaceholder.tsx`:
```tsx
interface Props { title: string }
export function AdminPlaceholder({ title }: Props) {
  return (
    <div className="p-8 max-w-[1000px] mx-auto">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
    </div>
  )
}
```

- [ ] **Step 5: Wire all placeholder routes**

Replace `ghp-ui/src/routes.tsx`:

```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { AdminPlaceholder } from '@/features/admin/AdminPlaceholder'
import { ShipmentList } from '@/features/shipment/ShipmentList'
import { ShipmentForm } from '@/features/shipment/ShipmentForm'
import { PrintView } from '@/features/shipment/print/PrintView'

export const router = createBrowserRouter([
  { path: '/login',    element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true,                  element: <Navigate to="/shipments" replace /> },
      { path: 'dashboard',            element: <DashboardPage /> },
      { path: 'shipments',            element: <ShipmentList /> },
      { path: 'shipments/:id',        element: <ShipmentForm /> },
      { path: 'profile',              element: <ProfilePage /> },
      { path: 'admin/suppliers',      element: <AdminPlaceholder title="供應商管理 / Suppliers" /> },
      { path: 'admin/users',          element: <AdminPlaceholder title="使用者管理 / Users" /> },
    ],
  },
  { path: '/shipments/:id/print', element: <PrintView /> },
  { path: '*', element: <div className="p-8">Not Found</div> },
])
```

- [ ] **Step 6: Compile + smoke**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npx tsc --noEmit && npm run dev
```

Visit each route — all render their placeholder.

- [ ] **Step 7: Commit**

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "feat(ui): placeholder pages for Login/Register/Dashboard/Profile/Admin"
```

---

### Task 38: Final smoke test + production build

**Files:** none

- [ ] **Step 1: Run all tests**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm test
```

Expected: 7 tests pass (calc.ts).

- [ ] **Step 2: Walk the happy path manually**

`npm run dev`. Then in browser:

1. Visit `/`. Redirects to `/shipments`. Sidebar (navy + gold rail), topbar (company name + user), 6 mock shipments listed with status badges.
2. Search "GH26-0029" — only that row shows. Clear; click "Posted" filter — only Posted shipments.
3. Click `+ 新增出貨單 / + New Shipment`. Modal opens, skeleton 200-800ms, then 3 BC orders. Click "建立出貨單" on `SO-2026-0044`.
4. Lands on a Draft form pre-filled with addresses + 1 packing line. Status badge = Draft.
5. Anchor nav (right) shows 4 sections; click Address — page scrolls.
6. Edit Header → Invoice Date.
7. Expand the packing line, edit Item No. Add a pallet via "新增棧板". Edit cartonFrom=1, cartonQty=10, nwPerCarton=12.5, gwPerCarton=13.5, measPerCarton=1.4. Watch cartonTo update to 10, totals update live.
8. Click `存草稿 / Save Draft` — toast "草稿已儲存".
9. Click `提交 / Submit` — toast "已提交"; status flips to Submitted; form locks (all inputs disabled), Save/Submit buttons gone.
10. Click Print icon — opens `/shipments/<id>/print` in new tab. Layout matches the xlsx (header, 2x2 blocks, items table by pallet, totals).
11. Back to list. Click Open on shipment `GH26-0029` (Posted). Form opens read-only, all 4 pallets visible inside the line accordion.
12. Print `GH26-0029`: 4 pallets render with composition lines `@1,000 PCS/@16.25/@17.25KGS/@1.38CUFT, 36CTN`.
13. Visit `/dashboard` — counts widget shows correct counts. "Go to Shipments" link works.
14. Toggle sidebar collapse — persists on reload.
15. No errors in DevTools console throughout.

- [ ] **Step 3: Production build**

```bash
cd C:/data/grandhall/ghp/ghp-ui && npm run build
```

Expected: clean build, no errors. Output in `ghp-ui/dist/`.

- [ ] **Step 4: Add `.gitignore` entries (if not present)**

Verify `ghp-ui/.gitignore` (auto-created by Vite) excludes `dist/`, `node_modules/`. If missing, add them.

- [ ] **Step 5: Commit**

If anything was tweaked in steps 1–4, commit:

```bash
cd C:/data/grandhall/ghp && git add ghp-ui/ && git commit -m "chore(ui): smoke-tested iteration 1; production build clean"
```

If nothing changed, skip. The plan ends here.

---

## Self-review

### Spec coverage
- Section 1 (Goals/non-goals): covered by Tasks 1–38; non-goals (real auth, real backend, real BC) intentionally not implemented. ✓
- Section 2 (Tech stack): Tasks 1–6 install all locked dependencies. ✓
- Section 3 (Visual system): Tasks 2–4 set up Tailwind + tokens. Tasks 19–23 implement primitives using those tokens. ✓
- Section 4 (Layout): Task 24 implements AppShell + Sidebar + Topbar. ✓
- Section 5 (Mock data layer): Tasks 14–18 cover fixtures, db, api handlers, query/mutation hooks. ✓
- Section 6.1 (Shipments list): Task 25. ✓
- Section 6.2 (BC picker): Task 26 with lazy fetch (`useBcOrders(open)`). ✓
- Section 6.3 (ShipmentForm Draft mode): Tasks 27–34. ✓
- Section 6.4 (read-only mode): same component with `readOnly` prop derived from status; Task 28 + 29-34 honor it. ✓
- Section 6.5 (Print view): Tasks 35–36. ✓
- Section 7 (Auto-calc): Tasks 9–11 (TDD), wired in Tasks 32–33. `assignCartonNumbers` runs on Submit in `mockApi.submitShipment` (Task 17). ✓
- Section 8 (Status & save): Tasks 28, 17 (mockApi), 25 (badge in list). Explicit save, no auto-save. ✓
- Section 9 (Component primitives): Tasks 19–23. Plus `AccordionLineCard` (33), `PalletSubTable` (32), `AddressBlock` (30). ✓
- Section 10 (File layout): Tasks produce the exact file structure listed. ✓
- Section 11 (Decisions pinned): localStorage key, sonner, single-page print — all wired. ✓
- Section 12 (Acceptance): Task 38 walks every acceptance bullet. ✓

### Placeholder scan
None remain. All TBD/TODO would be plan failures; spec self-review already cleared the spec, and this plan contains complete code for every step.

### Type consistency
- `calcSubLineDerived` input/output types defined in Task 9 are referenced consistently in Task 32 (`PalletSubTable`).
- `calcLineDerived` (Task 10) referenced in Task 33 (`AccordionLineCard`).
- `assignCartonNumbers` (Task 11) referenced in Task 17 (`mockApi.submitShipment`).
- `ShipmentDto`, `PackingLineDto`, `PackingSubLineDto` from Task 8 used in Tasks 14–18, 25, 28, 36.
- `LabelKey`/`L` from Task 12 used by every component that takes a `label`.
- Form schema types from Task 27 used by all form sections (28–34).
- No name drift detected.

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-05-01-ghp-frontend-iteration-1.md`. Two execution options:**

**1. Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review between tasks, fast iteration.

**2. Inline Execution** — Execute tasks in this session using executing-plans, batch execution with checkpoints.

**Which approach?**

