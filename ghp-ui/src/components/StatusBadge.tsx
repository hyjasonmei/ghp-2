import { ShipmentStatus, ShipmentStatusLabel } from '@/domain/enums'
import { cn } from '@/lib/cn'

const colorByStatus: Record<ShipmentStatus, string> = {
  [ShipmentStatus.Draft]:     'bg-gray-100 text-gray-700 border-gray-300',
  [ShipmentStatus.Submitted]: 'bg-amber-50 text-amber-800 border-amber-300',
  [ShipmentStatus.Confirmed]: 'bg-blue-50 text-blue-800 border-blue-300',
  [ShipmentStatus.Posted]:    'bg-green-50 text-green-800 border-green-300',
}

interface Props {
  status: ShipmentStatus
  className?: string
}

export function StatusBadge({ status, className }: Props) {
  const l = ShipmentStatusLabel[status]
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
      colorByStatus[status],
      className
    )}>
      {l.zh} / {l.en}
    </span>
  )
}
