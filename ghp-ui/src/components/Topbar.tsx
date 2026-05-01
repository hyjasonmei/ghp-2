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
