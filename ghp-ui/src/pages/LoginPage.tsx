import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/mocks/db'
import { L, bi } from '@/i18n/labels'

const DEMO_PASSWORD = 'demo'
const DEMO_ACCOUNTS = [
  { label: '供應商 / Supplier (Owner)', email: 'owner@amtrol.test',     id: 'user-owner-001' },
  { label: '供應商 / Supplier (Member)', email: 'shipping@amtrol.test', id: 'user-member-001' },
  { label: '管理員 / Admin',            email: 'admin@grandhall.test', id: 'admin-001' },
]

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('owner@amtrol.test')
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 300))
    const user = db.users.find((u) => u.email === email.trim().toLowerCase())
    if (!user) {
      setSubmitting(false)
      toast.error('帳號不存在 / Account not found')
      return
    }
    db.currentUserId = user.id
    localStorage.setItem('ghp-auth', '1')
    localStorage.setItem('ghp-current-user', user.id)
    toast.success(bi('loginSuccess'))
    navigate('/shipments')
  }

  const fillDemo = (acct: typeof DEMO_ACCOUNTS[number]) => {
    setEmail(acct.email)
    setPassword(DEMO_PASSWORD)
  }

  const copyAccount = async (acct: typeof DEMO_ACCOUNTS[number]) => {
    try {
      await navigator.clipboard.writeText(`${acct.email}\n${DEMO_PASSWORD}`)
      toast.success('已複製 / Copied')
    } catch {
      toast.error('複製失敗 / Copy failed')
    }
  }

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[var(--ghp-navy-900)] text-[var(--ghp-gold-500)] mb-3">
          <Package size={24} />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">GHP Supplier Portal</h1>
        <p className="text-xs text-[var(--ghp-text-muted)] mt-1">{L.login.zh} / {L.login.en}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label={bi('email')}>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </Field>
        <Field label={bi('password')}>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <div className="text-right">
          <Link to="/forgot-password" className="text-xs text-[var(--ghp-gold-500)] hover:underline">
            {L.forgotPassword.zh} / {L.forgotPassword.en}
          </Link>
        </div>
        <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
          {submitting ? '…' : bi('login')}
        </Button>
      </form>

      <div className="mt-5 pt-4 border-t border-[var(--ghp-border)]">
        <div className="text-[11px] uppercase tracking-wider text-[var(--ghp-text-muted)] mb-2">
          Demo 帳號 / Demo Accounts
        </div>
        <div className="space-y-1">
          {DEMO_ACCOUNTS.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-1 rounded-md bg-[var(--ghp-surface)] border border-[var(--ghp-border)] hover:border-[var(--ghp-gold-500)] transition-colors"
            >
              <button
                type="button"
                onClick={() => fillDemo(a)}
                title="點擊填入 / Click to fill"
                className="flex-1 flex items-center justify-between gap-3 px-3 py-1.5 text-xs text-left rounded-l-md hover:bg-[var(--ghp-row-hover)]"
              >
                <span className="font-medium text-[var(--ghp-text)] truncate">{a.label}</span>
                <span className="tabular-nums text-[var(--ghp-text-muted)] truncate">{a.email}</span>
              </button>
              <button
                type="button"
                onClick={() => copyAccount(a)}
                title="複製帳密 / Copy email + password"
                aria-label="Copy account"
                className="px-2 py-1.5 text-[var(--ghp-text-muted)] hover:text-[var(--ghp-gold-500)] hover:bg-[var(--ghp-row-hover)] rounded-r-md border-l border-[var(--ghp-border)]"
              >
                <Copy size={13} />
              </button>
            </div>
          ))}
        </div>
        <div className="text-[11px] text-[var(--ghp-text-muted)] mt-2 text-center">
          密碼一律 / Password: <code className="px-1 py-0.5 rounded bg-[var(--ghp-surface)] tabular-nums">{DEMO_PASSWORD}</code>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--ghp-border)] text-center text-xs text-[var(--ghp-text-muted)]">
        {L.noAccount.zh} / {L.noAccount.en}{' '}
        <Link to="/register" className="text-[var(--ghp-gold-500)] hover:underline ml-1">
          {L.registerHere.zh} / {L.registerHere.en}
        </Link>
      </div>
    </AuthLayout>
  )
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--ghp-surface)] px-4">
      <div className="w-full max-w-sm bg-white border border-[var(--ghp-border)] rounded-lg shadow-sm p-8">
        {children}
      </div>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--ghp-text)] mb-1">{label}</label>
      {children}
    </div>
  )
}
