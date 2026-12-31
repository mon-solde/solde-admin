import { IncomeSourcesActionDialog } from './income-sources-action-dialog'
import { IncomeSourcesDeleteDialog } from './income-sources-delete-dialog'
import { useIncomeSources } from './income-sources-provider'
import { IncomeSourcesStatusDialog } from './income-sources-status-dialog'

export function IncomeSourcesDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useIncomeSources()

  // Closes (or toggles) a dialog, then clears `currentRow` once its exit
  // animation has had time to finish — clearing it immediately would blank
  // the dialog's content while it's still visibly closing.
  const closeDialog = (key: Parameters<typeof setOpen>[0] = null) => {
    setOpen(key)
    setTimeout(() => setCurrentRow(null), 500)
  }

  return (
    <>
      <IncomeSourcesActionDialog
        key='income-source-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <IncomeSourcesActionDialog
          key={`income-source-edit-${currentRow.id}`}
          currentRow={currentRow}
          open={open === 'edit'}
          onOpenChange={() => closeDialog('edit')}
        />
      )}

      {currentRow && (
        <IncomeSourcesStatusDialog
          key={`income-source-status-${currentRow.id}`}
          open={open === 'status'}
          onOpenChange={() => closeDialog('status')}
          currentRow={currentRow}
        />
      )}

      {currentRow && (
        <IncomeSourcesDeleteDialog
          key={`income-source-delete-${currentRow.id}`}
          open={open === 'delete'}
          onOpenChange={() => closeDialog('delete')}
          currentRow={currentRow}
        />
      )}
    </>
  )
}
