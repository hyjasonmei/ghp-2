import { useState, useMemo } from 'react'
import { Users, Search, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/mocks/db'
import { SupplierRole } from '@/domain/enums'
import { L, bi } from '@/i18n/labels'
import type { UserDto } from '@/services/types'

export function AdminUsersPage() {
  const [, force] = useState(0)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all')

  // Seed a pending user on first render so the demo has something to approve.
  useState(() => {
    if (!db.users.some((u) => !u.isApproved)) {
      db.users.push({
        id: 'user-pending-001',
        userName: 'newco_owner',
        email: 'owner@newco.test',
        contactName: 'Maria Lopez',
        phone: '+886-3-1234567',
        supplierId: 999,
        supplierRole: SupplierRole.Owner,
        isApproved: false,
        isAdmin: false,
      })
    }
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.users
      .filter((u) => filter === 'all' || (filter === 'approved' ? u.isApproved : !u.isApproved))
      .filter((u) => q === '' || u.email.toLowerCase().includes(q) || u.contactName.toLowerCase().includes(q) || u.userName.toLowerCase().includes(q))
  }, [search, filter])

  const handleApprove = (u: UserDto) => {
    u.isApproved = true
    force((n) => n + 1)
    toast.success(`${u.contactName} ${L.approved.zh}`)
  }

  const handleReject = (u: UserDto) => {
    db.users = db.users.filter((x) => x.id !== u.id)
    force((n) => n + 1)
    toast.success(`${L.reject.zh} ${u.contactName}`)
  }

  const handleToggleRole = (u: UserDto) => {
    u.supplierRole = u.supplierRole === SupplierRole.Owner ? SupplierRole.Member : SupplierRole.Owner
    force((n) => n + 1)
    toast.success(bi('saved'))
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold inline-flex items-center gap-2">
            <Users size={22} className="text-[var(--ghp-text-muted)]" />
            {L.navUsers.zh} / {L.navUsers.en}
          </h1>
          <p className="text-sm text-[var(--ghp-text-muted)] mt-1">審核帳號、設定權限 · Approve accounts and manage roles</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ghp-text-muted)]" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜尋使用者 / Search user" className="pl-8" />
        </div>
        <FilterPill active={filter === 'all'}      onClick={() => setFilter('all')}     >{L.filterAll.zh} / {L.filterAll.en}</FilterPill>
        <FilterPill active={filter === 'approved'} onClick={() => setFilter('approved')}>{L.approved.zh} / {L.approved.en}</FilterPill>
        <FilterPill active={filter === 'pending'}  onClick={() => setFilter('pending')} >{L.pending.zh} / {L.pending.en}</FilterPill>
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="border-b border-[var(--ghp-border)] text-left text-[var(--ghp-text-muted)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">{bi('contactName')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('email')}</th>
              <th className="px-4 py-2.5 font-medium">Supplier</th>
              <th className="px-4 py-2.5 font-medium">{bi('role')}</th>
              <th className="px-4 py-2.5 font-medium">{bi('status')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{bi('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const supplier = db.suppliers.find((s) => s.id === u.supplierId)
              return (
                <tr key={u.id} className="border-b border-[var(--ghp-border)] last:border-0 hover:bg-[var(--ghp-row-hover)]">
                  <td className="px-4 py-2.5 font-medium">
                    {u.contactName}
                    {u.isAdmin && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[var(--ghp-navy-900)] text-white">ADMIN</span>}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--ghp-text-muted)]">{u.email}</td>
                  <td className="px-4 py-2.5">{supplier?.companyName ?? '—'}</td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => !u.isAdmin && handleToggleRole(u)}
                      disabled={u.isAdmin}
                      className="text-xs px-2 py-0.5 rounded border border-[var(--ghp-border)] hover:bg-[var(--ghp-row-hover)] disabled:opacity-50"
                      title={u.isAdmin ? '' : 'Click to toggle'}
                    >
                      {u.supplierRole === SupplierRole.Owner ? 'Owner' : 'Member'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <ApprovalBadge approved={u.isApproved} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      {!u.isApproved && (
                        <>
                          <Button size="sm" variant="primary" onClick={() => handleApprove(u)}>
                            <Check size={14} /> {L.approve.zh}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleReject(u)}>
                            <X size={14} /> {L.reject.zh}
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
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
