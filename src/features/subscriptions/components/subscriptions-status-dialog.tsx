import { ToggleStatusDialog } from '@/components/toggle-status-dialog'
import {
  useActivateRecurringCharge,
  useDeactivateRecurringCharge,
} from '../api/subscriptions-api'
import { type Subscription } from '../data/schema'

type SubscriptionsStatusDialogProps = {
  currentRow: Subscription
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SubscriptionsStatusDialog({
  currentRow,
  open,
  onOpenChange,
}: SubscriptionsStatusDialogProps) {
  const activateCharge = useActivateRecurringCharge()
  const deactivateCharge = useDeactivateRecurringCharge()
  const toggleCharge = currentRow.isActive ? deactivateCharge : activateCharge

  return (
    <ToggleStatusDialog
      name={currentRow.name}
      isActive={currentRow.isActive}
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={(appliesToCurrentMonth) =>
        toggleCharge.mutate(
          { id: currentRow.id, appliesToCurrentMonth },
          { onSuccess: () => onOpenChange(false) }
        )
      }
      isPending={toggleCharge.isPending}
    />
  )
}
