import { Trans } from '@lingui/react/macro'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useDeleteIncomeSource } from '../api/income-sources-api'
import { type IncomeSource } from '../data/schema'

type IncomeSourcesDeleteDialogProps = {
  currentRow: IncomeSource
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function IncomeSourcesDeleteDialog({
  currentRow,
  open,
  onOpenChange,
}: IncomeSourcesDeleteDialogProps) {
  const { mutate: deleteSource, isPending } = useDeleteIncomeSource()

  function handleDelete() {
    deleteSource(currentRow.id, {
      onSuccess: () => onOpenChange(false),
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <Trans>Supprimer le revenu mensuel</Trans>
          </AlertDialogTitle>
          <AlertDialogDescription>
            <Trans>
              Êtes-vous sûr de vouloir supprimer{' '}
              <span className='font-medium text-foreground'>
                {currentRow.name}
              </span>{' '}
              ? Cette action est irréversible.
            </Trans>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Trans>Annuler</Trans>
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className='text-destructive-foreground bg-destructive hover:bg-destructive/90'
          >
            <Trans>Supprimer</Trans>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
