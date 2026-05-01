import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Printer, FileText, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/StatusBadge'
import { EmptyState } from '@/components/EmptyState'
import { Card } from '@/components/Card'
import { useShipments } from '@/services/shipments'
import { ShipmentStatus, ShipmentStatusLabel, TransportMode, TransportModeLabel } from '@/domain/enums'
import { L, bi } from '@/i18n/labels'
import { cn } from '@/lib/cn'
import { BcOrderPickerDialog } from './BcOrderPickerDialog'

const STATUS_FILTERS: (ShipmentStatus | 'all')[] = ['all', ShipmentStatus.Draft, ShipmentStatus.Submitted, ShipmentStatus.Confirmed, ShipmentStatus.Posted]

export function ShipmentList() {
  const { data: shipments = [], isLoading } = useShipments()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all')
  const [pickerOpen, setPickerOpen] = useState(false)

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase()
    return shipments
      .filter((sh) => statusFilter === 'all' || sh.status === statusFilter)
      .filter((sh) =>
        s === '' ||
        sh.shipmentNo.toLowerCase().includes(s) ||
        sh.bcSalesOrderNo.toLowerCase().includes(s)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [shipments, search, statusFilter])

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold">{L.navShipments.zh} / {L.navShipments.en}</h1>
        </div>
        <Button variant="primary" onClick={() => setPickerOpen(true)}>
          <Plus size={16} /> {bi('newShipment')}
        </Button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ghp-text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`${L.searchShipment.zh} / ${L.searchShipment.en}`}
            className="pl-8"
          />
        </div>
        <div className="flex gap-1">
          {STATUS_FILTERS.map((f) => {
            const label = f === 'all' ? `${L.filterAll.zh} / ${L.filterAll.en}` : `${ShipmentStatusLabel[f].zh} / ${ShipmentStatusLabel[f].en}`
            return (
              <button
                key={String(f)}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'h-8 px-3 rounded-md text-xs border',
                  statusFilter === f
                    ? 'bg-[var(--ghp-navy-900)] text-white border-transparent'
                    : 'bg-white border-[var(--ghp-border)] text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]'
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="p-8 text-sm text-[var(--ghp-text-muted)]">Loading…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={32} />}
            title={`${L.emptyShipments.zh} / ${L.emptyShipments.en}`}
            action={
              <Button variant="primary" onClick={() => setPickerOpen(true)}>
                <Plus size={16} /> {bi('createFirst')}
              </Button>
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--ghp-border)] text-left text-[var(--ghp-text-muted)]">
              <tr>
                <th className="px-4 py-2.5 font-medium">{bi('shipmentNo')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('bcSalesOrderNo')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('invoiceDate')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('transport')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('status')}</th>
                <th className="px-4 py-2.5 font-medium">{bi('updatedAt')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{bi('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sh) => (
                <tr key={String(sh.id)} className="border-b border-[var(--ghp-border)] last:border-0 hover:bg-[var(--ghp-row-hover)]">
                  <td className="px-4 py-2.5 font-medium tabular-nums">{sh.shipmentNo}</td>
                  <td className="px-4 py-2.5 tabular-nums">{sh.bcSalesOrderNo}</td>
                  <td className="px-4 py-2.5 tabular-nums">{sh.invoiceDate}</td>
                  <td className="px-4 py-2.5">{TransportModeLabel[sh.transportMode as TransportMode].en}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={sh.status} /></td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--ghp-text-muted)]">{sh.updatedAt.slice(0, 10)}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <Button asChild size="sm" variant="ghost">
                        <Link to={`/shipments/${sh.id}`}>{bi('open')}</Link>
                      </Button>
                      <Button asChild size="icon" variant="ghost" title={bi('print')}>
                        <Link to={`/shipments/${sh.id}/print`} target="_blank"><Printer size={14} /></Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <BcOrderPickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </div>
  )
}
