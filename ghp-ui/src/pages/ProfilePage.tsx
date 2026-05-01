import { useState } from 'react'
import { User, Building2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SupplierRole } from '@/domain/enums'
import { db } from '@/mocks/db'
import { L, bi } from '@/i18n/labels'

export function ProfilePage() {
  const user = db.users.find((u) => u.id === db.currentUserId)
  const supplier = db.suppliers.find((s) => s.id === user?.supplierId)

  const [contactName, setContactName] = useState(user?.contactName ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [savingProfile, setSavingProfile] = useState(false)

  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })
  const [savingPwd, setSavingPwd] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    await new Promise((r) => setTimeout(r, 400))
    setSavingProfile(false)
    toast.success(bi('saved'))
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwd.next !== pwd.confirm) {
      toast.error('密碼不一致 / Passwords do not match')
      return
    }
    setSavingPwd(true)
    await new Promise((r) => setTimeout(r, 400))
    setSavingPwd(false)
    setPwd({ current: '', next: '', confirm: '' })
    toast.success(bi('passwordChanged'))
  }

  return (
    <div className="p-6 max-w-[860px] mx-auto space-y-5">
      <div className="mb-2">
        <h1 className="text-2xl font-semibold">{L.navProfile.zh} / {L.navProfile.en}</h1>
      </div>

      <Card>
        <CardHeader title={
          <span className="inline-flex items-center gap-2"><User size={16} className="text-[var(--ghp-text-muted)]" /> {L.userInfo.zh} / {L.userInfo.en}</span>
        }/>
        <CardBody>
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={bi('email')}>
              <Input value={user?.email ?? ''} disabled />
            </Field>
            <Field label={bi('role')}>
              <Input value={user?.supplierRole === SupplierRole.Owner ? 'Owner' : 'Member'} disabled />
            </Field>
            <Field label={bi('contactName')}>
              <Input value={contactName} onChange={(e) => setContactName(e.target.value)} />
            </Field>
            <Field label={bi('phone')}>
              <Input value={phone ?? ''} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" variant="primary" disabled={savingProfile}>{bi('save')}</Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {supplier && (
        <Card>
          <CardHeader title={
            <span className="inline-flex items-center gap-2"><Building2 size={16} className="text-[var(--ghp-text-muted)]" /> {L.supplierInfo.zh} / {L.supplierInfo.en}</span>
          }/>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <ReadField label={bi('supplierCode')} value={supplier.code ?? '—'} />
              <ReadField label={bi('company')}      value={supplier.companyName} />
              <ReadField label={bi('taxId')}        value={supplier.taxId ?? '—'} />
              <ReadField label={bi('phone')}        value={supplier.phone ?? '—'} />
              <ReadField label={bi('address')}      value={supplier.address ?? '—'} className="md:col-span-2" />
              <ReadField label={bi('bankName')}     value={supplier.bankName ?? '—'} />
              <ReadField label={bi('bankAccount')}  value={supplier.bankAccount ?? '—'} />
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title={
          <span className="inline-flex items-center gap-2"><Lock size={16} className="text-[var(--ghp-text-muted)]" /> {L.changePassword.zh} / {L.changePassword.en}</span>
        }/>
        <CardBody>
          <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label={bi('currentPassword')}>
              <Input type="password" value={pwd.current} onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))} required />
            </Field>
            <Field label={bi('newPassword')}>
              <Input type="password" value={pwd.next} onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))} required minLength={6} />
            </Field>
            <Field label={bi('confirmPassword')}>
              <Input type="password" value={pwd.confirm} onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))} required minLength={6} />
            </Field>
            <div className="md:col-span-3 flex justify-end">
              <Button type="submit" variant="primary" disabled={savingPwd}>{bi('changePassword')}</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--ghp-text)] mb-1">{label}</label>
      {children}
    </div>
  )
}

function ReadField({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <div className="text-xs text-[var(--ghp-text-muted)] mb-0.5">{label}</div>
      <div className="text-sm">{value}</div>
    </div>
  )
}
