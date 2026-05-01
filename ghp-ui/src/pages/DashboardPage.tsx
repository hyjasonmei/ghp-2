import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Package, FileText, CheckCircle, Send, Truck } from 'lucide-react'
import { useShipments } from '@/services/shipments'
import { ShipmentStatus, TransportMode, TransportModeLabel } from '@/domain/enums'
import { StatusBadge } from '@/components/StatusBadge'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { L, bi } from '@/i18n/labels'
import { db } from '@/mocks/db'

export function DashboardPage() {
  const { data: shipments = [] } = useShipments()
  const user = db.users.find((u) => u.id === db.currentUserId)

  const counts = useMemo(() => ({
    total: shipments.length,
    draft: shipments.filter((s) => s.status === ShipmentStatus.Draft).length,
    submitted: shipments.filter((s) => s.status === ShipmentStatus.Submitted).length,
    confirmed: shipments.filter((s) => s.status === ShipmentStatus.Confirmed).length,
    posted: shipments.filter((s) => s.status === ShipmentStatus.Posted).length,
  }), [shipments])

  const recent = useMemo(() =>
    [...shipments].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
  [shipments])

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">{L.navDashboard.zh} / {L.navDashboard.en}</h1>
        <p className="text-sm text-[var(--ghp-text-muted)] mt-1">
          歡迎 / Welcome, {user?.contactName}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <Kpi icon={<Package size={18} />}     label={bi('totalShipments')}  value={counts.total}     accent="navy" />
        <Kpi icon={<FileText size={18} />}    label={bi('draftCount')}      value={counts.draft}     accent="gray" />
        <Kpi icon={<Send size={18} />}        label={bi('submittedCount')}  value={counts.submitted} accent="amber" />
        <Kpi icon={<CheckCircle size={18} />} label={bi('confirmedCount')}  value={counts.confirmed} accent="blue" />
        <Kpi icon={<Truck size={18} />}       label={bi('postedCount')}     value={counts.posted}    accent="green" />
      </div>

      <Card>
        <CardHeader title={`${L.recentShipments.zh} / ${L.recentShipments.en}`} actions={
          <Link to="/shipments" className="text-xs text-[var(--ghp-gold-500)] hover:underline">
            {L.filterAll.zh} →
          </Link>
        }/>
        <CardBody className="p-0">
          {recent.length === 0 ? (
            <div className="px-5 py-8 text-sm text-[var(--ghp-text-muted)] text-center">
              {L.emptyShipments.zh} / {L.emptyShipments.en}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-[var(--ghp-border)] text-left text-[var(--ghp-text-muted)]">
                <tr>
                  <th className="px-5 py-2.5 font-medium">{bi('shipmentNo')}</th>
                  <th className="px-5 py-2.5 font-medium">{bi('bcSalesOrderNo')}</th>
                  <th className="px-5 py-2.5 font-medium">{bi('transport')}</th>
                  <th className="px-5 py-2.5 font-medium">{bi('status')}</th>
                  <th className="px-5 py-2.5 font-medium">{bi('updatedAt')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((sh) => (
                  <tr key={String(sh.id)} className="border-b border-[var(--ghp-border)] last:border-0 hover:bg-[var(--ghp-row-hover)]">
                    <td className="px-5 py-2.5">
                      <Link to={`/shipments/${sh.id}`} className="font-medium tabular-nums hover:text-[var(--ghp-gold-500)]">
                        {sh.shipmentNo}
                      </Link>
                    </td>
                    <td className="px-5 py-2.5 tabular-nums">{sh.bcSalesOrderNo}</td>
                    <td className="px-5 py-2.5">{TransportModeLabel[sh.transportMode as TransportMode].en}</td>
                    <td className="px-5 py-2.5"><StatusBadge status={sh.status} /></td>
                    <td className="px-5 py-2.5 tabular-nums text-[var(--ghp-text-muted)]">{sh.updatedAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

const accentMap = {
  navy:  { bg: 'bg-[var(--ghp-navy-900)]/5',   icon: 'bg-[var(--ghp-navy-900)] text-white' },
  gray:  { bg: 'bg-gray-50',                   icon: 'bg-gray-200 text-gray-700' },
  amber: { bg: 'bg-amber-50',                  icon: 'bg-amber-500 text-white' },
  blue:  { bg: 'bg-blue-50',                   icon: 'bg-blue-500 text-white' },
  green: { bg: 'bg-green-50',                  icon: 'bg-green-600 text-white' },
} as const

function Kpi({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: number; accent: keyof typeof accentMap }) {
  const c = accentMap[accent]
  return (
    <div className={`bg-white border border-[var(--ghp-border)] rounded-lg p-4 ${c.bg}`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-md ${c.icon}`}>{icon}</span>
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
      </div>
      <div className="text-xs text-[var(--ghp-text-muted)] truncate">{label}</div>
    </div>
  )
}
