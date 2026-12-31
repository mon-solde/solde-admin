import { useNavigate } from '@tanstack/react-router'
import { type Row } from '@tanstack/react-table'
import { Trans } from '@lingui/react/macro'
import { Eye, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type MonthlyBudget } from '../data/schema'

type DataTableRowActionsProps = {
  row: Row<MonthlyBudget>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const navigate = useNavigate()

  function openDetail() {
    navigate({
      to: '/budget/detail',
      search: { year: row.original.year, month: row.original.month },
    })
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
        <DropdownMenuItem onClick={openDetail}>
          <Eye size={14} className='me-2' />
          <Trans>Voir le détail</Trans>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
