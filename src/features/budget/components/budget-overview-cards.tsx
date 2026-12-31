import { Plural, Trans, useLingui } from '@lingui/react/macro'
import { centsToEuros, formatEuros } from '@/lib/money'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type MonthlyRecurringCharge } from '../data/schema'

// On a phone the three cards share one box, so the incomes below stay in sight.
const cardClassName =
  'max-sm:gap-1 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:py-0 max-sm:shadow-none'
const cardHeaderClassName = 'pb-2 max-sm:px-0 max-sm:pb-0'
const cardContentClassName = 'max-sm:px-0'
const amountClassName = 'text-lg font-bold sm:text-2xl'

type BudgetOverviewCardsProps = {
  receivedAmount: number
  recurringCharges: MonthlyRecurringCharge[]
  totalCharges: number
  savedAmount: number
  missingAmount: number
}

export function BudgetOverviewCards({
  receivedAmount,
  recurringCharges,
  totalCharges,
  savedAmount,
  missingAmount,
}: BudgetOverviewCardsProps) {
  const { i18n } = useLingui()
  const automaticCount = recurringCharges.filter(
    (c) => c.type === 'AUTOMATIC'
  ).length
  const manualCount = recurringCharges.filter((c) => c.type === 'MANUAL').length
  const totalCount = recurringCharges.length

  return (
    <div className='grid grid-cols-2 gap-4 max-sm:rounded-xl max-sm:border max-sm:bg-card max-sm:p-4 max-sm:shadow-sm sm:grid-cols-3'>
      <Card className={cardClassName}>
        <CardHeader className={cardHeaderClassName}>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Revenus reçus</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent className={cardContentClassName}>
          <p className={amountClassName}>
            {formatEuros(centsToEuros(receivedAmount), i18n.locale)}
          </p>
        </CardContent>
      </Card>

      <Card className={cardClassName}>
        <CardHeader className={cardHeaderClassName}>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Charges totales</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent className={cardContentClassName}>
          <p className={cn(amountClassName, 'text-red-600')}>
            − {formatEuros(centsToEuros(totalCharges), i18n.locale)}
          </p>
          <p className='mt-1 text-xs text-muted-foreground max-sm:hidden'>
            <Plural value={totalCount} one='# charge' other='# charges' />
            {automaticCount > 0 && manualCount > 0 && (
              <span>
                {' '}
                (
                <Trans>
                  {automaticCount} auto ·{' '}
                  <Plural
                    value={manualCount}
                    one='# manuelle'
                    other='# manuelles'
                  />
                </Trans>
                )
              </span>
            )}
          </p>
        </CardContent>
      </Card>

      <Card
        className={cn(
          cardClassName,
          'max-sm:order-first max-sm:col-span-2 max-sm:border-b max-sm:pb-4'
        )}
      >
        <CardHeader className={cardHeaderClassName}>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Mis en épargne</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent className={cardContentClassName}>
          <p className='text-3xl font-bold text-green-600 sm:text-2xl'>
            {formatEuros(centsToEuros(savedAmount), i18n.locale)}
          </p>
          {missingAmount > 0 && (
            <p className='mt-1 text-xs text-muted-foreground'>
              <Trans>
                Encore {formatEuros(centsToEuros(missingAmount), i18n.locale)}{' '}
                pour couvrir les charges
              </Trans>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
