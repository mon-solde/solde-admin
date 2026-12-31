import { useState } from 'react'
import { format } from 'date-fns'
import { getCookie, setCookie } from '@/lib/cookies'
import { useGetMonthlyBudget } from '../api/budget-api'
import { getIncomesToConfirm } from '../data/data'
import { BudgetReceiveIncomeDialog } from './budget-receive-income-dialog'

const REMINDER_COOKIE_MAX_AGE = 60 * 60 * 24 // 1 day

const reminderCookieName = (incomeSourceId: string) =>
  `income_reminder_${incomeSourceId}`

// Asks, when the app opens, whether the incomes due this month have arrived —
// one at a time, and at most once a day each.
export function IncomeReminder() {
  const now = new Date()
  const today = format(now, 'yyyy-MM-dd')
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const { data: budget } = useGetMonthlyBudget(year, month)
  // Kept with the day, for an app left open overnight.
  const [answers, setAnswers] = useState<string[]>([])

  const income = getIncomesToConfirm(budget?.incomes ?? [], now).find(
    ({ incomeSourceId }) =>
      !answers.includes(`${incomeSourceId} ${today}`) &&
      getCookie(reminderCookieName(incomeSourceId)) !== today
  )

  if (!income) return null

  // Closing the window is the same answer as "not yet".
  function handleClose(incomeSourceId: string) {
    setCookie(
      reminderCookieName(incomeSourceId),
      today,
      REMINDER_COOKIE_MAX_AGE
    )
    setAnswers((previous) => [...previous, `${incomeSourceId} ${today}`])
  }

  return (
    <BudgetReceiveIncomeDialog
      key={`income-reminder-${income.incomeSourceId}`}
      year={year}
      month={month}
      income={income}
      isReminder
      open
      onOpenChange={() => handleClose(income.incomeSourceId)}
    />
  )
}
