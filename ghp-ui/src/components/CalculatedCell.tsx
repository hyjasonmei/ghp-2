import { cn } from '@/lib/cn'

interface Props {
  value: string | number | null | undefined
  className?: string
  title?: string
}

export function CalculatedCell({ value, className, title = '自動計算 / auto' }: Props) {
  return (
    <div
      title={title}
      className={cn(
        'h-9 px-3 flex items-center text-sm tabular-nums rounded-md border border-[var(--ghp-border)]',
        'bg-[var(--ghp-calc-bg)] text-[var(--ghp-text-muted)] cursor-not-allowed',
        className
      )}
    >
      {value == null || value === '' ? '—' : value}
    </div>
  )
}
