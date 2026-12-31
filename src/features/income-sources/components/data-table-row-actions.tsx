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
import { type IncomeSource } from '../data/schema'
import { useIncomeSources } from './income-sources-provider'

type DataTableRowActionsProps = {
  row: Row<IncomeSource>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { setOpen, setCurrentRow } = useIncomeSources()
  const source = row.original

  function openEditDialog() {
    setCurrentRow(source)
    setOpen('edit')
  }

  function openDeleteDialog() {
    setCurrentRow(source)
    setOpen('delete')
  }

  function openStatusDialog() {
    setCurrentRow(source)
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
          {source.isActive ? (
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
