import { Trans } from '@lingui/react/macro'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

type CurrentMonthCheckboxProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function CurrentMonthCheckbox({
  checked,
  onCheckedChange,
}: CurrentMonthCheckboxProps) {
  return (
    <div className='flex items-center gap-2'>
      <Checkbox
        id='apply-to-current-month'
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
      <Label htmlFor='apply-to-current-month' className='font-normal'>
        <Trans>Appliquer aussi au mois en cours</Trans>
      </Label>
    </div>
  )
}
