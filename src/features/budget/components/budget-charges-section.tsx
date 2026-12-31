import { SelectOrdinal, Trans, useLingui } from '@lingui/react/macro'
import { centsToEuros, formatEuros } from '@/lib/money'
import { type MonthlyRecurringCharge } from '../data/schema'
import { BudgetSection } from './budget-section'

type BudgetChargesSectionProps = {
  entries: MonthlyRecurringCharge[]
}

export function BudgetChargesSection({ entries }: BudgetChargesSectionProps) {
  const { i18n } = useLingui()
  const sortedEntries = [...entries].sort(
    (a, b) => b.amount - a.amount || a.label.localeCompare(b.label, 'fr')
  )

  return (
    <BudgetSection
      title={<Trans>Charges</Trans>}
      emptyMessage={<Trans>Aucune charge ce mois</Trans>}
      isEmpty={sortedEntries.length === 0}
    >
      {sortedEntries.map((entry) => (
        <li
          key={entry.id}
          className='flex items-center justify-between gap-3 py-3 text-sm'
        >
          <div className='flex min-w-0 flex-wrap items-baseline gap-x-2'>
            <span className='wrap-anywhere'>{entry.label}</span>
            {entry.type === 'AUTOMATIC' && entry.dueDay && (
              <span className='text-xs text-muted-foreground lowercase'>
                <Trans>
                  Le <SelectOrdinal value={entry.dueDay} one='#er' other='#' />
                </Trans>
              </span>
            )}
          </div>
          <span className='shrink-0 font-medium tabular-nums'>
            {formatEuros(centsToEuros(entry.amount), i18n.locale)}
          </span>
        </li>
      ))}
    </BudgetSection>
  )
}
