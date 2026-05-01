import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AuthLayout, Field } from './LoginPage'
import { L, bi } from '@/i18n/labels'

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    contactName: '',
    phone: '',
    supplierCode: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      toast.error('密碼不一致 / Passwords do not match')
      return
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 600))
    toast.success(bi('registerSent'))
    navigate('/login')
  }

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[var(--ghp-navy-900)] text-[var(--ghp-gold-500)] mb-3">
          <UserPlus size={24} />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">{L.register.zh} / {L.register.en}</h1>
        <p className="text-xs text-[var(--ghp-text-muted)] mt-1">建立供應商帳號 · Create supplier account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label={bi('email')}>
          <Input type="email" value={form.email} onChange={update('email')} required />
        </Field>
        <Field label={bi('contactName')}>
          <Input value={form.contactName} onChange={update('contactName')} required />
        </Field>
        <Field label={bi('phone')}>
          <Input type="tel" value={form.phone} onChange={update('phone')} />
        </Field>
        <Field label={bi('supplierCode')}>
          <Input value={form.supplierCode} onChange={update('supplierCode')} placeholder="例如 / e.g. AMTROL" required />
        </Field>
        <Field label={bi('password')}>
          <Input type="password" value={form.password} onChange={update('password')} required minLength={6} />
        </Field>
        <Field label={bi('confirmPassword')}>
          <Input type="password" value={form.confirmPassword} onChange={update('confirmPassword')} required minLength={6} />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full mt-2">
          {submitting ? '…' : bi('register')}
        </Button>
      </form>

      <div className="mt-6 pt-4 border-t border-[var(--ghp-border)] text-center text-xs text-[var(--ghp-text-muted)]">
        {L.haveAccount.zh} / {L.haveAccount.en}{' '}
        <Link to="/login" className="text-[var(--ghp-gold-500)] hover:underline ml-1">
          {L.signInHere.zh} / {L.signInHere.en}
        </Link>
      </div>
    </AuthLayout>
  )
}
