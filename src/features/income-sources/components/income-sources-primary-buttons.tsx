import { Trans } from '@lingui/react/macro'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useIncomeSources } from './income-sources-provider'

export function IncomeSourcesPrimaryButtons() {
  const { setOpen } = useIncomeSources()
  return (
    <Button className='space-x-1' onClick={() => setOpen('add')}>
      <span>
        <Trans>Nouveau revenu</Trans>
      </span>
      <PlusIcon size={18} />
    </Button>
  )
}
