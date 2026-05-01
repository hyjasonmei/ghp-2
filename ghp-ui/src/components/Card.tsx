import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('bg-[var(--ghp-card)] border border-[var(--ghp-border)] rounded-lg', className)} {...props} />
}

interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  anchorId?: string
}

export function CardHeader({ title, subtitle, actions, anchorId, className, ...props }: CardHeaderProps) {
  return (
    <div id={anchorId} className={cn('px-5 py-3 border-b border-[var(--ghp-border)] flex items-center justify-between scroll-mt-20', className)} {...props}>
      <div>
        <h2 className="text-base font-semibold text-[var(--ghp-text)]">{title}</h2>
        {subtitle && <p className="text-xs text-[var(--ghp-text-muted)] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 py-4', className)} {...props} />
}
