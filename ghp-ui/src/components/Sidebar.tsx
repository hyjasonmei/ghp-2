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
        {collapsed ? (
          <span className="font-semibold tracking-wide text-[var(--ghp-gold-500)]">G</span>
        ) : (
          <img src="/logo.png" alt="GrandHall" className="h-7 w-auto select-none" draggable={false} />
        )}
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
