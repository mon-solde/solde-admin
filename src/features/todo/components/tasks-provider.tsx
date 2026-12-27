import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Task } from '@/features/vehicles/data/schema'
import { type DoneTask } from '@/features/vehicles/detail/components/task-expense-proposal'

type TasksDialogType = 'add' | 'edit' | 'delete'

type TasksContextType = {
  open: TasksDialogType | null
  setOpen: (str: TasksDialogType | null) => void
  currentRow: Task | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Task | null>>
  // Just ticked off: its expense is being proposed.
  doneTask: DoneTask | null
  setDoneTask: React.Dispatch<React.SetStateAction<DoneTask | null>>
}

const TasksContext = React.createContext<TasksContextType | null>(null)

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<TasksDialogType>(null)
  const [currentRow, setCurrentRow] = useState<Task | null>(null)
  const [doneTask, setDoneTask] = useState<DoneTask | null>(null)

  return (
    <TasksContext
      value={{
        open,
        setOpen,
        currentRow,
        setCurrentRow,
        doneTask,
        setDoneTask,
      }}
    >
      {children}
    </TasksContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTasks = () => {
  const ctx = React.useContext(TasksContext)
  if (!ctx) throw new Error('useTasks has to be used within <TasksProvider>')
  return ctx
}
