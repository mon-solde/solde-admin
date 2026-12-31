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
  takenBackAmount?: number
  // Absent until the month is over.
  netSavedAmount?: number
  missingAmount: number
}

export function BudgetOverviewCards({
  receivedAmount,
  recurringCharges,
  totalCharges,
  savedAmount,
  takenBackAmount,
  netSavedAmount,
  missingAmount,
}: BudgetOverviewCardsProps) {
  const { i18n } = useLingui()
  const automaticCount = recurringCharges.filter(
    (c) => c.type === 'AUTOMATIC'
  ).length
  const manualCount = recurringCharges.filter((c) => c.type === 'MANUAL').length
  const isOver = netSavedAmount !== undefined
  // Before the charges are covered, the result would only be a big negative
  // amount because the incomes have not arrived yet.
  const savedSoFar =
    takenBackAmount !== undefined && missingAmount === 0
      ? savedAmount - takenBackAmount
      : undefined
  const resultAmount = netSavedAmount ?? savedSoFar
  const mainAmount = resultAmount ?? savedAmount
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
            {isOver ? (
              <Trans>Économisé</Trans>
            ) : resultAmount !== undefined ? (
              <Trans>Économisé pour l&apos;instant</Trans>
            ) : (
              <Trans>Mis de côté</Trans>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className={cardContentClassName}>
          <p
            className={cn(
              'text-3xl font-bold sm:text-2xl',
              mainAmount < 0 ? 'text-red-600' : 'text-green-600'
            )}
          >
            {formatEuros(centsToEuros(mainAmount), i18n.locale)}
          </p>
          {resultAmount !== undefined && (
            <p className='mt-1 text-xs text-muted-foreground'>
              {missingAmount > 0 ? (
                <Trans>
                  {formatEuros(centsToEuros(missingAmount), i18n.locale)} de
                  charges non couvertes,{' '}
                  {formatEuros(centsToEuros(takenBackAmount ?? 0), i18n.locale)}{' '}
                  repris
                </Trans>
              ) : (
                <Trans>
                  {formatEuros(centsToEuros(savedAmount), i18n.locale)} mis de
                  côté −{' '}
                  {formatEuros(centsToEuros(takenBackAmount ?? 0), i18n.locale)}{' '}
                  repris
                </Trans>
              )}
            </p>
          )}
          {resultAmount === undefined && missingAmount > 0 && (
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
