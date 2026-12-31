import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type IncomeSource } from '../data/schema'

type IncomeSourcesDialogType = 'add' | 'edit' | 'status' | 'delete'

type IncomeSourcesContextType = {
  open: IncomeSourcesDialogType | null
  setOpen: (str: IncomeSourcesDialogType | null) => void
  currentRow: IncomeSource | null
  setCurrentRow: React.Dispatch<React.SetStateAction<IncomeSource | null>>
}

const IncomeSourcesContext =
  React.createContext<IncomeSourcesContextType | null>(null)

export function IncomeSourcesProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useDialogState<IncomeSourcesDialogType>(null)
  const [currentRow, setCurrentRow] = useState<IncomeSource | null>(null)

  return (
    <IncomeSourcesContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </IncomeSourcesContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useIncomeSources = () => {
  const ctx = React.useContext(IncomeSourcesContext)
  if (!ctx)
    throw new Error(
      'useIncomeSources has to be used within <IncomeSourcesProvider>'
    )
  return ctx
}
