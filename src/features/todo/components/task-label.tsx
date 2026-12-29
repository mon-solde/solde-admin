import { Trans } from '@lingui/react/macro'
import { cn } from '@/lib/utils'
import { useIsTouchLayout } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { LongText } from '@/components/long-text'
import { type Task } from '@/features/vehicles/data/schema'

// The label of a task in the table: truncated there, readable in full in a
// bottom sheet on a phone and in a tooltip with a mouse.
export function TaskLabel({ task }: { task: Task }) {
  const isTouchLayout = useIsTouchLayout()
  const truncated = cn(
    'max-w-48 ps-3 sm:max-w-96',
    task.doneAt && 'text-muted-foreground line-through'
  )

  if (!isTouchLayout)
    return (
      <LongText
        className={truncated}
        contentClassName='max-h-[40vh] max-w-sm overflow-y-auto text-pretty wrap-anywhere whitespace-pre-wrap'
      >
        {task.label}
      </LongText>
    )

  return (
    <Drawer autoFocus>
      <DrawerTrigger asChild>
        <button type='button' className='flex min-h-11 w-full text-start'>
          <span className={cn('self-center truncate', truncated)}>
            {task.label}
          </span>
        </button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle className='px-4 pt-4 pb-2'>
          <Trans>Chose à faire</Trans>
        </DrawerTitle>
        <div className='min-h-0 overflow-y-auto overscroll-contain px-4 pb-2'>
          <p className='text-base leading-relaxed wrap-anywhere whitespace-pre-wrap'>
            {task.label}
          </p>
        </div>
        <div className='p-4 pb-[max(1rem,env(safe-area-inset-bottom))]'>
          <DrawerClose asChild>
            <Button variant='outline' className='h-12 w-full text-base'>
              <Trans>Fermer</Trans>
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
