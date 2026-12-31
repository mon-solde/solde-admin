import { type MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import { CheckCircle2, XCircle } from 'lucide-react'

// Keyed by the real API values — used for the status badge cells.
// `label` is a message descriptor, not a resolved string — resolve with
// `i18n._(item.label)` at the point of use to stay reactive to language
// switches (see budget/data/data.ts for the same pattern).
export const incomeSourceStatuses = [
  { label: msg`Actif`, value: 'active' as const, icon: CheckCircle2 },
  { label: msg`Inactif`, value: 'inactive' as const, icon: XCircle },
]

// Keyed by the French URL filter values (see vehicles' equivalent split) —
// used for the Statut Select in the table toolbar, distinct from the
// badge-display array above.
export const incomeSourceStatusFilterOptions: Array<{
  label: MessageDescriptor
  value: 'en cours' | 'inactif'
}> = [
  { label: msg`En cours`, value: 'en cours' },
  { label: msg`Inactif`, value: 'inactif' },
]

export const statusColorMap: Record<string, string> = {
  active: 'text-green-600 bg-green-50 border-green-200',
  inactive: 'text-gray-500 bg-gray-50 border-gray-200',
}
