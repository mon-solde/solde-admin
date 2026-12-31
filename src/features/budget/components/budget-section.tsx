import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type BudgetSectionProps = {
  title: ReactNode
  // Shown in place of the lines when there are none.
  emptyMessage: ReactNode
  isEmpty: boolean
  className?: string
  children: ReactNode
}

// A titled list of the month: plain lines, no box around each one.
export function BudgetSection({
  title,
  emptyMessage,
  isEmpty,
  className,
  children,
}: BudgetSectionProps) {
  return (
    <section className={cn('min-w-0 space-y-3', className)}>
      <h3 className='font-semibold'>{title}</h3>
      {isEmpty ? (
        <p className='text-sm text-muted-foreground'>{emptyMessage}</p>
      ) : (
        <ul className='divide-y border-t'>{children}</ul>
      )}
    </section>
  )
}
