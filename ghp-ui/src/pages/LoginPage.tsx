import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { L, bi } from '@/i18n/labels'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('owner@amtrol.test')
  const [password, setPassword] = useState('demo')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 400))
    localStorage.setItem('ghp-auth', '1')
    toast.success(bi('loginSuccess'))
    navigate('/shipments')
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

      <div className="mt-6 pt-4 border-t border-[var(--ghp-border)] text-center text-xs text-[var(--ghp-text-muted)]">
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
