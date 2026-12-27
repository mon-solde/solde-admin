import { Trans, useLingui } from '@lingui/react/macro'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useDeleteTask } from '@/features/vehicles/api/vehicles-api'
import { type Task } from '@/features/vehicles/data/schema'

type TasksDeleteDialogProps = {
  currentRow: Task
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TasksDeleteDialog({
  currentRow,
  open,
  onOpenChange,
}: TasksDeleteDialogProps) {
  const { t } = useLingui()
  const { mutate: deleteTask, isPending } = useDeleteTask()

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={() =>
        deleteTask(
          { vehicleId: currentRow.vehicleId, taskId: currentRow.id },
          {
            onSuccess: () => {
              toast.success(t`Chose à faire supprimée.`)
              onOpenChange(false)
            },
          }
        )
      }
      isLoading={isPending}
      title={t`Supprimer cette chose à faire`}
      desc={
        <p>
          <Trans>
            Êtes-vous sûr de vouloir supprimer{' '}
            <span className='font-bold'>{currentRow.label}</span> ? Cette action
            est irréversible.
          </Trans>
        </p>
      }
      confirmText={t`Supprimer`}
      destructive
    />
  )
}
