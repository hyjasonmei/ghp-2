import { Link, useNavigate } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, LogOut, User } from 'lucide-react'
import { db } from '@/mocks/db'
import { L } from '@/i18n/labels'

export function Topbar() {
  const navigate = useNavigate()
  const user = db.users.find((u) => u.id === db.currentUserId)
  const supplier = db.suppliers.find((s) => s.id === user?.supplierId)

  const handleLogout = () => {
    localStorage.removeItem('ghp-auth')
    navigate('/login')
  }

  return (
    <header className="h-14 bg-white border-b border-[var(--ghp-border)] flex items-center justify-between px-6">
      <div className="text-sm text-[var(--ghp-text-muted)]">
        <span className="font-medium text-[var(--ghp-text)]">{supplier?.companyName ?? 'GHP'}</span>
      </div>

      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button className="inline-flex items-center gap-2 h-9 px-3 rounded-md text-sm hover:bg-[var(--ghp-row-hover)] transition-colors">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--ghp-navy-900)] text-white text-xs font-medium">
              {user?.contactName?.charAt(0) ?? '?'}
            </span>
            <span className="text-[var(--ghp-text)]">{user?.contactName}</span>
            <ChevronDown size={14} className="text-[var(--ghp-text-muted)]" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={4}
            align="end"
            className="min-w-[200px] bg-white border border-[var(--ghp-border)] rounded-md shadow-md p-1 z-50"
          >
            <div className="px-3 py-2 border-b border-[var(--ghp-border)] mb-1">
              <div className="text-sm font-medium truncate">{user?.contactName}</div>
              <div className="text-xs text-[var(--ghp-text-muted)] truncate">{user?.email}</div>
            </div>
            <DropdownMenu.Item asChild>
              <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 text-sm rounded outline-none hover:bg-[var(--ghp-row-hover)] cursor-pointer">
                <User size={14} className="text-[var(--ghp-text-muted)]" />
                <span>{L.navProfile.zh} / {L.navProfile.en}</span>
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-[var(--ghp-border)]" />
            <DropdownMenu.Item
              onSelect={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-sm rounded outline-none hover:bg-[var(--ghp-row-hover)] cursor-pointer text-[var(--ghp-error)]"
            >
              <LogOut size={14} />
              <span>{L.logout.zh} / {L.logout.en}</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </header>
  )
}
