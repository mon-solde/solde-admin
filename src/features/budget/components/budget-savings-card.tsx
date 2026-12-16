import { Trans, useLingui } from '@lingui/react/macro'
import { centsToEuros, formatEuros } from '@/lib/money'
import { cn } from '@/lib/utils'
import useDialogState from '@/hooks/use-dialog-state'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  type BudgetSavingsWithdrawal,
  type SavingsDestination,
} from '../data/schema'
import { BudgetSavingsSheet } from './budget-savings-sheet'

type BudgetSavingsCardProps = {
  availableForSavings: number
  totalSaved: number
  remainingToSave: number
  savingsWithdrawals: BudgetSavingsWithdrawal[]
  month: number
  year: number
  onAddWithdrawal: (withdrawal: {
    amount: number
    destination: SavingsDestination
    withdrawalDate: Date
    isSettled: boolean
  }) => void
  onDepositWithdrawal: (withdrawalId: string) => void
}

export function BudgetSavingsCard({
  availableForSavings,
  totalSaved,
  remainingToSave,
  savingsWithdrawals,
  month,
  year,
  onAddWithdrawal,
  onDepositWithdrawal,
}: BudgetSavingsCardProps) {
  const [isSheetOpen, setIsSheetOpen] = useDialogState<boolean>(false)
  const { i18n } = useLingui()

  return (
    <>
      <Card>
        <CardHeader className='pb-3'>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Épargne</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm text-muted-foreground'>
              <Trans>Disponible pour épargner</Trans>
            </span>
            <span
              className={cn(
                'font-semibold',
                availableForSavings >= 0 ? 'text-green-600' : 'text-red-600'
              )}
            >
              {formatEuros(centsToEuros(availableForSavings), i18n.locale)}
            </span>
          </div>

          <Separator />

          <button
            type='button'
            onClick={() => setIsSheetOpen(true)}
            className='flex w-full items-center justify-between rounded-md border px-4 py-3 text-start transition-colors hover:bg-muted'
          >
            <span className='text-sm text-muted-foreground'>
              <Trans>Mis de côté ce mois</Trans>
            </span>
            <span className='font-semibold text-green-600'>
              {formatEuros(centsToEuros(totalSaved), i18n.locale)}
            </span>
          </button>

          <Separator />

          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium'>
              <Trans>Reste à retirer</Trans>
            </span>
            <span
              className={cn(
                'font-bold',
                remainingToSave <= 0 ? 'text-green-600' : 'text-amber-600'
              )}
            >
              {formatEuros(centsToEuros(remainingToSave), i18n.locale)}
            </span>
          </div>
        </CardContent>
      </Card>

      <BudgetSavingsSheet
        savingsWithdrawals={savingsWithdrawals}
        totalSaved={totalSaved}
        availableForSavings={availableForSavings}
        month={month}
        year={year}
        open={isSheetOpen ?? false}
        onOpenChange={setIsSheetOpen}
        onAddWithdrawal={onAddWithdrawal}
        onDepositWithdrawal={onDepositWithdrawal}
      />
    </>
  )
}
