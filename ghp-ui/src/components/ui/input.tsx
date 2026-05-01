import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-md border border-[var(--ghp-border)] bg-white px-3 text-sm',
        'placeholder:text-[var(--ghp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ghp-gold-500)] focus:ring-offset-1',
        'disabled:bg-[var(--ghp-calc-bg)] disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'
