import { type Row } from '@tanstack/react-table'
import { Trans, useLingui } from '@lingui/react/macro'
import { CheckCircle2, MoreHorizontal, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type SavingsHistoryEntry } from '../data/data'
import { useSavings } from './savings-provider'

type DataTableRowActionsProps = {
  row: Row<SavingsHistoryEntry>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { setOpen, setCurrentRow, settleMovement } = useSavings()
  const { t } = useLingui()

  if (row.original.details.type !== 'MANUAL') return null

  function openDeleteDialog() {
    setCurrentRow(row.original)
    setOpen('delete')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <MoreHorizontal size={16} />
          <span className='sr-only'>{t`Ouvrir le menu`}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {!row.original.isSettled && (
          <DropdownMenuItem onClick={() => settleMovement(row.original.id)}>
            <CheckCircle2 size={14} className='me-2' />
            {row.original.kind === 'withdrawal' ? (
              <Trans>Marquer comme payé</Trans>
            ) : (
              <Trans>Marquer comme déposé</Trans>
            )}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          className='text-destructive focus:text-destructive'
          onClick={openDeleteDialog}
        >
          <Trash2 size={14} className='me-2' />
          <Trans>Supprimer</Trans>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
