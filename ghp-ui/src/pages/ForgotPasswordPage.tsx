import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AuthLayout, Field } from './LoginPage'
import { L, bi } from '@/i18n/labels'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 500))
    toast.success(bi('resetSent'))
    navigate('/login')
  }

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[var(--ghp-navy-900)] text-[var(--ghp-gold-500)] mb-3">
          <KeyRound size={24} />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">{L.forgotPassword.zh} / {L.forgotPassword.en}</h1>
        <p className="text-xs text-[var(--ghp-text-muted)] mt-1">輸入註冊信箱，我們會寄送重設連結 · Enter your email and we'll send a reset link</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label={bi('email')}>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
          {submitting ? '…' : bi('sendResetLink')}
        </Button>
      </form>

      <div className="mt-6 pt-4 border-t border-[var(--ghp-border)] text-center text-xs text-[var(--ghp-text-muted)]">
        <Link to="/login" className="text-[var(--ghp-gold-500)] hover:underline">
          ← {L.back.zh} / {L.back.en}
        </Link>
      </div>
    </AuthLayout>
  )
}
