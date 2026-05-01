import { L, type LabelKey } from '@/i18n/labels'
import { cn } from '@/lib/cn'

interface Props {
  k: LabelKey
  className?: string
  required?: boolean
}

export function BilingualLabel({ k, className, required }: Props) {
  const l = L[k]
  return (
    <label className={cn('block text-[13px] font-medium text-[var(--ghp-text)]', className)}>
      {l.zh} <span className="text-[var(--ghp-text-muted)] font-normal">/ {l.en}</span>
      {required && <span className="text-[var(--ghp-error)] ml-1">*</span>}
    </label>
  )
}
