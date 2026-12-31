import { format, getDaysInMonth } from 'date-fns'
import { type MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import { type MonthlyIncome } from './schema'

// Resolve with `i18n._(MONTH_MESSAGES[month - 1])` at the point of use —
// `msg` only captures the message for translation, it doesn't resolve it
// against the active locale (unlike `t`, which needs an active render/call
// context to stay reactive to language switches).
export const MONTH_MESSAGES: MessageDescriptor[] = [
  msg`Janvier`,
  msg`Février`,
  msg`Mars`,
  msg`Avril`,
  msg`Mai`,
  msg`Juin`,
  msg`Juillet`,
  msg`Août`,
  msg`Septembre`,
  msg`Octobre`,
  msg`Novembre`,
  msg`Décembre`,
]

// Incomes of the current month that should have arrived by now. An unknown day
// counts as the 1st; the 31st falls on the last day of a shorter month.
export function getIncomesToConfirm(
  incomes: MonthlyIncome[],
  today: Date
): MonthlyIncome[] {
  return incomes.filter(
    ({ expectedAmount, expectedDay = 1, receivedAmount }) =>
      expectedAmount !== undefined &&
      receivedAmount === undefined &&
      Math.min(expectedDay, getDaysInMonth(today)) <= today.getDate()
  )
}

export function getTodayAsInputValue(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
