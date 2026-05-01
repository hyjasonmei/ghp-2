import { useState, useMemo } from 'react'
import { Building2, Search, Check, X, Edit3 } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/mocks/db'
import { L, bi } from '@/i18n/labels'
import type { SupplierDto } from '@/services/types'

export function AdminSuppliersPage() {
  const [, force] = useState(0)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all')

  // Seed a pending supplier on first render so the demo has something to approve.
  useState(() => {
    if (!db.suppliers.some((s) => !s.isApproved)) {
      db.suppliers.push({
        id: 999,
        code: 'NEWCO',
        companyName: 'Newco Industries Ltd.',
        taxId: '87654321',
        phone: '+886-3-1234567',
        address: 'No. 1, Industrial Park Rd., Hsinchu, Taiwan',
        bankName: 'Mega Bank',
        bankAccount: '987-654-321000',
        isApproved: false,
      })
    }
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.suppliers
      .filter((s) => filter === 'all' || (filter === 'approved' ? s.isApproved : !s.isApproved))
      .filter((s) => q === '' || s.companyName.toLowerCase().includes(q) || (s.code ?? '').toLowerCase().includes(q))
  }, [search, filter])

  const handleApprove = (s: SupplierDto) => {
    s.isApproved = true
    force((n) => n + 1)
    toast.success(`${s.companyName} ${L.approved.zh}`)
  }

  const handleReject = (s: SupplierDto) => {
    db.suppliers = db.suppliers.filter((x) => x.id !== s.id)
    force((n) => n + 1)
    toast.success(`${L.reject.zh} ${s.companyName}`)
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold inline-flex items-center gap-2">
            <Building2 size={22} className="text-[var(--ghp-text-muted)]" />
            {L.navSuppliers.zh} / {L.navSuppliers.en}
          </h1>
          <p className="text-sm text-[var(--ghp-text-muted)] mt-1">管理員審核與維護供應商 · Approve and manage supplier accounts</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ghp-text-muted)]" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜尋公司名稱 / Search company" className="pl-8" />
        </div>
        <FilterPill active={filter === 'all'}      onClick={() => setFilter('all')}     >{L.filterAll.zh} / {L.filterAll.en}</FilterPill>
        <FilterPill active={filter === 'approved'} onClick={() => setFilter('approved')}>{L.approved.zh} / {L.approved.en}</FilterPill>
        <FilterPill active={filter === 'pending'}  onClick={() => setFilter('pending')} >{L.pending.zh} / {L.pending.en}</FilterPill>
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="border-b border-[var(--ghp-border)] text-left text-[var(--ghp-text-muted)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">{bi('supplierCode')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('company')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('taxId')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('phone')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('status')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{bi('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-[var(--ghp-border)] last:border-0 hover:bg-[var(--ghp-row-hover)]">
                <td className="px-4 py-2.5 font-medium tabular-nums">{s.code ?? '—'}</td>
                <td className="px-4 py-2.5">{s.companyName}</td>
                <td className="px-4 py-2.5 tabular-nums">{s.taxId ?? '—'}</td>
                <td className="px-4 py-2.5 tabular-nums text-[var(--ghp-text-muted)]">{s.phone ?? '—'}</td>
                <td className="px-4 py-2.5">
                  <ApprovalBadge approved={s.isApproved} />
                </td>
                <td className="px-4 py-2.5 text-right">
                  <div className="inline-flex gap-1">
                    {!s.isApproved && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => handleApprove(s)}>
                          <Check size={14} /> {L.approve.zh}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleReject(s)}>
                          <X size={14} /> {L.reject.zh}
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => toast.info(bi('comingSoon'))}>
                      <Edit3 size={14} /> {L.edit.zh}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-[var(--ghp-text-muted)]">無資料 / No matches</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`h-8 px-3 rounded-md text-xs border ${active ? 'bg-[var(--ghp-navy-900)] text-white border-transparent' : 'bg-white border-[var(--ghp-border)] text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]'}`}
    >
      {children}
    </button>
  )
}

function ApprovalBadge({ approved }: { approved: boolean }) {
  return approved ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-green-50 text-green-800 border-green-300">
      {L.approved.zh} / {L.approved.en}
    </span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-amber-50 text-amber-800 border-amber-300">
      {L.pending.zh} / {L.pending.en}
    </span>
  )
}
