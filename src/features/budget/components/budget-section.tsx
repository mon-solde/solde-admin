import { type ReactNode } from 'react'

type BudgetSectionProps = {
  title: ReactNode
  // Shown in place of the lines when there are none.
  emptyMessage: ReactNode
  isEmpty: boolean
  children: ReactNode
}

// A titled list of the month: plain lines, no box around each one.
export function BudgetSection({
  title,
  emptyMessage,
  isEmpty,
  children,
}: BudgetSectionProps) {
  return (
    <section className='min-w-0 space-y-3'>
      <h3 className='font-semibold'>{title}</h3>
      {isEmpty ? (
        <p className='text-sm text-muted-foreground'>{emptyMessage}</p>
      ) : (
        <ul className='divide-y border-t'>{children}</ul>
      )}
    </section>
  )
}
