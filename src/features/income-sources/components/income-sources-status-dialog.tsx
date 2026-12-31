import { ToggleStatusDialog } from '@/components/toggle-status-dialog'
import {
  useActivateIncomeSource,
  useDeactivateIncomeSource,
} from '../api/income-sources-api'
import { type IncomeSource } from '../data/schema'

type IncomeSourcesStatusDialogProps = {
  currentRow: IncomeSource
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function IncomeSourcesStatusDialog({
  currentRow,
  open,
  onOpenChange,
}: IncomeSourcesStatusDialogProps) {
  const activateSource = useActivateIncomeSource()
  const deactivateSource = useDeactivateIncomeSource()
  const toggleSource = currentRow.isActive ? deactivateSource : activateSource

  return (
    <ToggleStatusDialog
      name={currentRow.name}
      isActive={currentRow.isActive}
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={(appliesToCurrentMonth) =>
        toggleSource.mutate(
          { id: currentRow.id, appliesToCurrentMonth },
          { onSuccess: () => onOpenChange(false) }
        )
      }
      isPending={toggleSource.isPending}
    />
  )
}
