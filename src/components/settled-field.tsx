import { useId } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type SettledFieldProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label: React.ReactNode
  description: React.ReactNode
}

// The "is this money already where it's going?" toggle shared by every form
// that moves money in or out of savings — see isSettled in voit-api.
export function SettledField({
  checked,
  onCheckedChange,
  label,
  description,
}: SettledFieldProps) {
  const id = useId()

  return (
    <div className='flex items-center justify-between gap-4 rounded-lg border p-3'>
      <div className='space-y-0.5'>
        <Label htmlFor={id} className='text-sm font-medium'>
          {label}
        </Label>
        <p className='text-xs text-muted-foreground'>{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}
