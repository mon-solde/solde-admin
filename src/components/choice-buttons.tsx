import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { RadioGroup } from '@/components/ui/radio-group'

type ChoiceButtonsProps = Omit<
  React.ComponentProps<typeof RadioGroup>,
  'children'
> & {
  options: { value: string; label: React.ReactNode }[]
}

// One question answered in one tap: every answer is visible as a button.
export function ChoiceButtons({
  options,
  value: chosen,
  className,
  ...props
}: ChoiceButtonsProps) {
  return (
    <RadioGroup
      value={chosen}
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    >
      {options.map(({ value, label }) => (
        <RadioGroupPrimitive.Item key={value} value={value} asChild>
          <Button
            variant={value === chosen ? 'default' : 'outline'}
            className='h-auto min-h-11 font-normal whitespace-normal sm:min-h-9'
          >
            {label}
          </Button>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroup>
  )
}
