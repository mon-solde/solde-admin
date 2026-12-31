import { Trans, useLingui } from '@lingui/react/macro'
import { centsToEuros, formatEuros } from '@/lib/money'
import { type TakenBack } from '../data/schema'
import { BudgetSection } from './budget-section'

type BudgetTakenBackSectionProps = {
  // Biggest first, as sent by the API.
  entries: TakenBack[]
  totalAmount: number
}

export function BudgetTakenBackSection({
  entries,
  totalAmount,
}: BudgetTakenBackSectionProps) {
  const { i18n } = useLingui()
  if (entries.length === 0) return null

  return (
    <BudgetSection
      title={
        <Trans>
          Repris dans l&apos;épargne :{' '}
          {formatEuros(centsToEuros(totalAmount), i18n.locale)}
        </Trans>
      }
      emptyMessage={null}
      isEmpty={false}
    >
      {entries.map((entry) => (
        <li
          key={entry.recurringChargeId ?? 'no-reason'}
          className='flex items-center justify-between gap-3 py-3 text-sm'
        >
          <span className='min-w-0 wrap-anywhere'>
            {entry.label ?? <Trans>Sans motif</Trans>}
          </span>
          <span className='shrink-0 font-medium tabular-nums'>
            {formatEuros(centsToEuros(entry.amount), i18n.locale)}
          </span>
        </li>
      ))}
    </BudgetSection>
  )
}
