import { type Row } from '@tanstack/react-table'
import { Trans } from '@lingui/react/macro'
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  PlayCircle,
  PauseCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type Subscription } from '../data/schema'
import { useSubscriptions } from './subscriptions-provider'

type DataTableRowActionsProps = {
  row: Row<Subscription>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { setOpen, setCurrentRow } = useSubscriptions()
  const charge = row.original

  function openEditDialog() {
    setCurrentRow(charge)
    setOpen('edit')
  }

  function openDeleteDialog() {
    setCurrentRow(charge)
    setOpen('delete')
  }

  function openStatusDialog() {
    setCurrentRow(charge)
    setOpen('status')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <MoreHorizontal size={16} />
          <span className='sr-only'>
            <Trans>Ouvrir le menu</Trans>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={openStatusDialog}>
          {charge.isActive ? (
            <>
              <PauseCircle size={14} className='me-2' />
              <Trans>Désactiver</Trans>
            </>
          ) : (
            <>
              <PlayCircle size={14} className='me-2' />
              <Trans>Activer</Trans>
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openEditDialog}>
          <Pencil size={14} className='me-2' />
          <Trans>Modifier</Trans>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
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
