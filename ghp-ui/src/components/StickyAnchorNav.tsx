import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

interface Anchor {
  id: string
  label: string
}

interface Props {
  anchors: Anchor[]
  className?: string
}

export function StickyAnchorNav({ anchors, className }: Props) {
  const [active, setActive] = useState(anchors[0]?.id)

  useEffect(() => {
    const observers: IntersectionObserver[] = []
    anchors.forEach((a) => {
      const el = document.getElementById(a.id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(a.id)
        },
        { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [anchors])

  return (
    <nav className={cn('hidden lg:block sticky top-20 self-start w-48', className)} aria-label="Section nav">
      <ul className="border-l border-[var(--ghp-border)]">
        {anchors.map((a) => {
          const isActive = a.id === active
          return (
            <li key={a.id}>
              <a
                href={`#${a.id}`}
                className={cn(
                  '-ml-px block pl-4 py-1.5 text-sm border-l-2 transition-colors',
                  isActive
                    ? 'border-[var(--ghp-gold-500)] text-[var(--ghp-text)] font-medium'
                    : 'border-transparent text-[var(--ghp-text-muted)] hover:text-[var(--ghp-text)]'
                )}
              >
                {a.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
