import { cn } from '@/lib/cn'

interface Option<T extends string | number> { value: T; label: string }
interface Props<T extends string | number> {
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  className?: string
  disabled?: boolean
}

export function SegmentedControl<T extends string | number>({ value, options, onChange, className, disabled }: Props<T>) {
  return (
    <div className={cn('inline-flex rounded-md border border-[var(--ghp-border)] bg-white p-0.5', className)} role="radiogroup">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3 h-7 text-xs rounded transition-colors',
              active
                ? 'bg-[var(--ghp-navy-900)] text-white'
                : 'text-[var(--ghp-text)] hover:bg-[var(--ghp-row-hover)]',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
