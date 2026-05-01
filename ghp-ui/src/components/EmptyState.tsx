import { type ReactNode } from 'react'

interface Props {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-[var(--ghp-text-muted)] mb-3">{icon}</div>}
      <p className="text-base font-medium text-[var(--ghp-text)]">{title}</p>
      {description && <p className="text-sm text-[var(--ghp-text-muted)] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
