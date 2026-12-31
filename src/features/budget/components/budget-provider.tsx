import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type MonthlyIncome } from '../data/schema'

type BudgetDialogType = 'receiveIncome'

type BudgetContextType = {
  open: BudgetDialogType | null
  setOpen: (type: BudgetDialogType | null) => void
  currentIncome: MonthlyIncome | null
  setCurrentIncome: React.Dispatch<React.SetStateAction<MonthlyIncome | null>>
}

const BudgetContext = React.createContext<BudgetContextType | null>(null)

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<BudgetDialogType>(null)
  const [currentIncome, setCurrentIncome] = useState<MonthlyIncome | null>(null)

  return (
    <BudgetContext value={{ open, setOpen, currentIncome, setCurrentIncome }}>
      {children}
    </BudgetContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useBudget = () => {
  const ctx = React.useContext(BudgetContext)
  if (!ctx) throw new Error('useBudget has to be used within <BudgetProvider>')
  return ctx
}
