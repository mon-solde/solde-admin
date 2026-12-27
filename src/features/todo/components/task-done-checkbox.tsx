import { Checkbox } from '@/components/ui/checkbox'
import { useSetTaskDone } from '@/features/vehicles/api/vehicles-api'
import { type Task } from '@/features/vehicles/data/schema'
import { useTasks } from './tasks-provider'

export function TaskDoneCheckbox({ task }: { task: Task }) {
  const { setDoneTask } = useTasks()
  const { mutateAsync: setTaskDone, isPending } = useSetTaskDone()

  // mutateAsync, not mutate's callbacks: ticking removes the row, and
  // callbacks are dropped when the component that asked is gone.
  const toggle = async (done: boolean) => {
    try {
      await setTaskDone({
        vehicleId: task.vehicleId,
        taskId: task.id,
        done,
      })
    } catch {
      // Already reported by the global mutation error handler.
      return
    }
    if (done) setDoneTask({ vehicleId: task.vehicleId, task })
  }

  return (
    <Checkbox
      checked={task.doneAt !== null}
      disabled={isPending}
      onCheckedChange={(checked) => void toggle(checked === true)}
      aria-label={task.label}
      className='translate-y-[2px]'
    />
  )
}
