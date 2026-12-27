import { useState } from 'react'
import { useGetVehicleDetail } from '../../api/vehicles-api'
import { type Task } from '../../data/schema'
import { ExpenseMutateDrawer } from './expense-mutate-drawer'

export type DoneTask = {
  vehicleId: string
  task: Pick<Task, 'id' | 'label'>
}

type TaskExpenseProposalProps = DoneTask & {
  onClose: () => void
}

// Offers to record the expense of a task that was just ticked off. Closing
// the form is a valid answer: the task stays done, without an expense.
export function TaskExpenseProposal({
  vehicleId,
  task,
  onClose,
}: TaskExpenseProposalProps) {
  const { data: vehicle } = useGetVehicleDetail(vehicleId)
  const [open, setOpen] = useState(true)

  // A sold vehicle takes no more expenses.
  if (!vehicle || vehicle.status === 'SOLD') return null

  return (
    <ExpenseMutateDrawer
      vehicle={vehicle}
      proposedTask={task}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onClose()
      }}
    />
  )
}
