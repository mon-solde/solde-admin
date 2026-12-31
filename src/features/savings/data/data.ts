import { type MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'

export type SavingsSource = 'bank' | 'cash'

// A transfer is neither an addition nor a withdrawal: the money only changes
// place.
export type SavingsHistoryKind = 'addition' | 'withdrawal' | 'transfer'

// What a withdrawal was for: one of the user's manual charges, or money that
// only moves between the bank and cash savings.
export type WithdrawalReason =
  | { type: 'CHARGE'; recurringChargeId: string }
  | { type: 'TRANSFER' }

export type SavingsEntryDetails =
  | { type: 'MANUAL'; label: string }
  | {
      type: 'CHARGE'
      recurringChargeId: string
      chargeName: string
      label?: string
    }
  | {
      type: 'TRANSFER'
      from: SavingsSource
      to: SavingsSource
      label?: string
    }
  | { type: 'DEBT'; contactName: string }
  | { type: 'REPAYMENT'; contactName: string; vehicleName?: string }
  | { type: 'BUDGET'; year: number; month: number; incomeNames: string[] }
  | { type: 'VEHICLE_EXPENSE'; expenseLabel: string; vehicleName: string }
  | { type: 'VEHICLE_SALE'; vehicleName: string }

export type SavingsHistoryEntry = {
  id: string
  details: SavingsEntryDetails
  date: Date
  note?: string
  amount: number
  kind: SavingsHistoryKind
  // The account the money left, for a transfer.
  source: SavingsSource
  isSettled: boolean
}

export const savingsMovementKinds: {
  label: MessageDescriptor
  value: string
}[] = [
  { label: msg`Ajout`, value: 'addition' },
  { label: msg`Retrait`, value: 'withdrawal' },
  { label: msg`Transfert`, value: 'transfer' },
]

export const savingsSources: { label: MessageDescriptor; value: string }[] = [
  { label: msg`Banque`, value: 'bank' },
  { label: msg`Espèces`, value: 'cash' },
]

export function getTodayAsInputValue(): string {
  return new Date().toISOString().split('T')[0]
}

// The answer that isn't a charge id, in the list of possible reasons.
export const TRANSFER = 'TRANSFER'

export function toWithdrawalReason(choice: string): WithdrawalReason {
  return choice === TRANSFER
    ? { type: 'TRANSFER' }
    : { type: 'CHARGE', recurringChargeId: choice }
}
