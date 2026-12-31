import { getRouteApi, Link } from '@tanstack/react-router'
import { Trans } from '@lingui/react/macro'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { LanguageSwitch } from '@/components/language-switch'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { useGetMonthlyBudget } from './api/budget-api'
import { BudgetChargesSection } from './components/budget-charges-section'
import { BudgetDialogs } from './components/budget-dialogs'
import { BudgetIncomesSection } from './components/budget-incomes-section'
import { BudgetMonthNavigator } from './components/budget-month-navigator'
import { BudgetOverviewCards } from './components/budget-overview-cards'
import { BudgetProvider, useBudget } from './components/budget-provider'
import { BudgetTakenBackSection } from './components/budget-taken-back-section'
import { type MonthlyBudget, type MonthlyIncome } from './data/schema'
import { useBudgetState } from './hooks/use-budget-state'

const route = getRouteApi('/_authenticated/budget/detail')

type BudgetMonthContentProps = {
  budget: MonthlyBudget
}

function BudgetMonthContent({ budget }: BudgetMonthContentProps) {
  const { setOpen, setCurrentIncome } = useBudget()
  const { recurringCharges, incomes, totalCharges, missingAmount } =
    useBudgetState(budget)

  function openReceiveIncomeDialog(income: MonthlyIncome) {
    setCurrentIncome(income)
    setOpen('receiveIncome')
  }

  return (
    <div className='flex flex-col gap-6'>
      <BudgetOverviewCards
        receivedAmount={budget.receivedAmount}
        recurringCharges={recurringCharges}
        totalCharges={totalCharges}
        savedAmount={budget.savedAmount}
        takenBackAmount={budget.takenBackAmount}
        netSavedAmount={budget.netSavedAmount}
        missingAmount={missingAmount}
      />
      <div className='grid gap-8 lg:grid-cols-3 lg:gap-12'>
        <div className='flex min-w-0 flex-col gap-8 lg:col-span-2'>
          <BudgetTakenBackSection
            entries={budget.takenBack}
            totalAmount={budget.takenBackAmount ?? 0}
          />
          <BudgetIncomesSection
            entries={incomes}
            onReceiveClick={openReceiveIncomeDialog}
          />
        </div>
        <BudgetChargesSection entries={recurringCharges} />
      </div>
    </div>
  )
}

function BudgetContent() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const year = search.year ?? new Date().getFullYear()
  const month = search.month ?? new Date().getMonth() + 1

  const { data: budget, isLoading } = useGetMonthlyBudget(year, month)

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-3'>
          <Button asChild variant='ghost' size='icon'>
            <Link to='/budget'>
              <ArrowLeft size={18} />
            </Link>
          </Button>
          <Separator orientation='vertical' className='h-5' />
        </div>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <LanguageSwitch />
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6 sm:gap-8'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <BudgetMonthNavigator year={year} month={month} navigate={navigate} />
        </div>

        {isLoading ? (
          <div className='flex flex-col gap-6'>
            <div className='grid gap-4 sm:grid-cols-3'>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className='h-28 rounded-xl max-sm:h-40 max-sm:not-first:hidden'
                />
              ))}
            </div>
            <div className='grid gap-8 lg:grid-cols-3 lg:gap-12'>
              <Skeleton className='h-48 rounded-xl lg:col-span-2' />
              <Skeleton className='h-48 rounded-xl' />
            </div>
          </div>
        ) : budget ? (
          <BudgetMonthContent
            key={`${budget.year}-${budget.month}`}
            budget={budget}
          />
        ) : (
          <div className='flex flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground'>
            <p className='text-lg font-medium'>
              <Trans>Mois non disponible</Trans>
            </p>
            <p className='text-sm'>
              <Trans>
                Les mois s&apos;affichent jusqu&apos;au mois prochain.
              </Trans>
            </p>
          </div>
        )}
      </Main>

      <BudgetDialogs year={year} month={month} />
    </>
  )
}

export function Budget() {
  return (
    <BudgetProvider>
      <BudgetContent />
    </BudgetProvider>
  )
}
