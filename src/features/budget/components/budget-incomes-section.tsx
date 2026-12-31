import { SelectOrdinal, Trans, useLingui } from '@lingui/react/macro'
import { Check, Pencil } from 'lucide-react'
import { formatDayMonth } from '@/lib/dates'
import { centsToEuros, formatEuros } from '@/lib/money'
import { Button } from '@/components/ui/button'
import { type MonthlyIncome } from '../data/schema'
import { BudgetSection } from './budget-section'

type BudgetIncomesSectionProps = {
  entries: MonthlyIncome[]
  onReceiveClick: (income: MonthlyIncome) => void
  className?: string
}

const isReceived = (income: MonthlyIncome) =>
  income.receivedAmount !== undefined

export function BudgetIncomesSection({
  entries,
  onReceiveClick,
  className,
}: BudgetIncomesSectionProps) {
  const { i18n, t } = useLingui()
  // What is still missing comes first.
  const sortedEntries = [...entries].sort(
    (a, b) =>
      Number(isReceived(a)) - Number(isReceived(b)) ||
      a.label.localeCompare(b.label, 'fr')
  )

  return (
    <BudgetSection
      title={<Trans>Revenus</Trans>}
      emptyMessage={<Trans>Aucun revenu attendu ce mois</Trans>}
      isEmpty={sortedEntries.length === 0}
      className={className}
    >
      {sortedEntries.map((entry) => (
        <li
          key={entry.incomeSourceId}
          className='flex items-center justify-between gap-3 py-3'
        >
          <div className='flex min-w-0 flex-col gap-0.5'>
            <span className='font-medium wrap-anywhere'>{entry.label}</span>
            <span className='flex items-center gap-1 text-sm text-muted-foreground'>
              {entry.receivedAt ? (
                <>
                  <Check size={14} className='shrink-0 text-green-600' />
                  <span>
                    <Trans>
                      Reçu le {formatDayMonth(entry.receivedAt, i18n.locale)}
                    </Trans>
                  </span>
                </>
              ) : entry.expectedDay ? (
                <span>
                  <Trans>
                    Attendu le{' '}
                    <SelectOrdinal
                      value={entry.expectedDay}
                      one='#er'
                      other='#'
                    />
                  </Trans>
                </span>
              ) : (
                <Trans>Attendu</Trans>
              )}
            </span>
          </div>
          <div className='flex shrink-0 items-center gap-3'>
            {entry.receivedAmount !== undefined ? (
              <>
                <span className='font-semibold tabular-nums'>
                  {formatEuros(centsToEuros(entry.receivedAmount), i18n.locale)}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='-me-3 text-muted-foreground max-lg:size-11'
                  aria-label={t`Modifier le montant reçu`}
                  onClick={() => onReceiveClick(entry)}
                >
                  <Pencil />
                </Button>
              </>
            ) : (
              <>
                <span className='font-semibold text-muted-foreground tabular-nums'>
                  {formatEuros(
                    centsToEuros(entry.expectedAmount ?? 0),
                    i18n.locale
                  )}
                </span>
                <Button
                  className='max-lg:h-11'
                  onClick={() => onReceiveClick(entry)}
                >
                  <Trans>Reçu</Trans>
                </Button>
              </>
            )}
          </div>
        </li>
      ))}
    </BudgetSection>
  )
}
