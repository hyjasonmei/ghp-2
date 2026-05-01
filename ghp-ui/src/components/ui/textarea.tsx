import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'min-h-20 w-full rounded-md border border-[var(--ghp-border)] bg-white px-3 py-2 text-sm',
        'placeholder:text-[var(--ghp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ghp-gold-500)] focus:ring-offset-1',
        'disabled:bg-[var(--ghp-calc-bg)]',
        className
      )}
      {...props}
    />
  )
)
Textarea.displayName = 'Textarea'
