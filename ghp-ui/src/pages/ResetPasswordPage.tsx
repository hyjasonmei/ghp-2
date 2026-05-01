import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AuthLayout, Field } from './LoginPage'
import { L, bi } from '@/i18n/labels'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? 'demo-token'
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error('密碼不一致 / Passwords do not match')
      return
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 500))
    toast.success(bi('passwordReset'))
    navigate('/login')
  }

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[var(--ghp-navy-900)] text-[var(--ghp-gold-500)] mb-3">
          <Lock size={24} />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">{L.resetPassword.zh} / {L.resetPassword.en}</h1>
        <p className="text-xs text-[var(--ghp-text-muted)] mt-1">Token: <span className="tabular-nums">{token.slice(0, 8)}…</span></p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label={bi('newPassword')}>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoFocus />
        </Field>
        <Field label={bi('confirmPassword')}>
          <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
          {submitting ? '…' : bi('resetPassword')}
        </Button>
      </form>
    </AuthLayout>
  )
}
