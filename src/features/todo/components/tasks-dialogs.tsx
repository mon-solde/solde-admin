import { TaskExpenseProposal } from '@/features/vehicles/detail/components/task-expense-proposal'
import { TasksActionDialog } from './tasks-action-dialog'
import { TasksDeleteDialog } from './tasks-delete-dialog'
import { useTasks } from './tasks-provider'

export function TasksDialogs({ fixedVehicleId }: { fixedVehicleId?: string }) {
  const { open, setOpen, currentRow, setCurrentRow, doneTask, setDoneTask } =
    useTasks()

  // Closes (or toggles) a dialog, then clears `currentRow` once its exit
  // animation has had time to finish — clearing it immediately would blank
  // the dialog's content while it's still visibly closing.
  const closeDialog = (key: Parameters<typeof setOpen>[0] = null) => {
    setOpen(key)
    setTimeout(() => setCurrentRow(null), 500)
  }

  return (
    <>
      <TasksActionDialog
        key='task-add'
        fixedVehicleId={fixedVehicleId}
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <>
          <TasksActionDialog
            key={`task-edit-${currentRow.id}`}
            currentRow={currentRow}
            open={open === 'edit'}
            onOpenChange={() => closeDialog('edit')}
          />

          <TasksDeleteDialog
            key={`task-delete-${currentRow.id}`}
            currentRow={currentRow}
            open={open === 'delete'}
            onOpenChange={() => closeDialog('delete')}
          />
        </>
      )}

      {doneTask && (
        <TaskExpenseProposal
          key={doneTask.task.id}
          {...doneTask}
          onClose={() => setDoneTask(null)}
        />
      )}
    </>
  )
}
