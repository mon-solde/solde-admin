import { useState } from 'react'
import { Trans } from '@lingui/react/macro'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { CurrentMonthCheckbox } from '@/components/current-month-checkbox'

type ToggleStatusDialogProps = {
  name: string
  isActive: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (appliesToCurrentMonth: boolean) => void
  isPending: boolean
}

export function ToggleStatusDialog({
  name,
  isActive,
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: ToggleStatusDialogProps) {
  // Same defaults as the API: a pause leaves the current month as it is, a
  // resume counts right away.
  const [appliesToCurrentMonth, setAppliesToCurrentMonth] = useState(!isActive)

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        isActive ? (
          <Trans>Désactiver {name}</Trans>
        ) : (
          <Trans>Activer {name}</Trans>
        )
      }
      desc={
        isActive ? (
          <p>
            <Trans>Ne comptera plus à partir du mois prochain.</Trans>
          </p>
        ) : (
          <p>
            <Trans>Comptera de nouveau à partir du mois prochain.</Trans>
          </p>
        )
      }
      confirmText={
        isActive ? <Trans>Désactiver</Trans> : <Trans>Activer</Trans>
      }
      handleConfirm={() => onConfirm(appliesToCurrentMonth)}
      isLoading={isPending}
    >
      <CurrentMonthCheckbox
        checked={appliesToCurrentMonth}
        onCheckedChange={setAppliesToCurrentMonth}
      />
    </ConfirmDialog>
  )
}
