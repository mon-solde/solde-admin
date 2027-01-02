import { useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useLingui } from '@lingui/react/macro'
import { Loader2 } from 'lucide-react'
import { centsToEuros, eurosToCents } from '@/lib/money'
import { Button } from '@/components/ui/button'
import { DecimalInput } from '@/components/ui/decimal-input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useDeleteReceivedIncome, useReceiveIncome } from '../api/budget-api'
import { getTodayAsInputValue, MONTH_MESSAGES } from '../data/data'
import { type MonthlyIncome } from '../data/schema'

type BudgetReceiveIncomeDialogProps = {
  year: number
  month: number
  income: MonthlyIncome
  // Asked by the app itself (see IncomeReminder), not opened by the user.
  isReminder?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BudgetReceiveIncomeDialog({
  year,
  month,
  income,
  isReminder = false,
  open,
  onOpenChange,
}: BudgetReceiveIncomeDialogProps) {
  const { mutate: receiveIncome, isPending: isReceiving } = useReceiveIncome()
  const { mutate: deleteReceivedIncome, isPending: isDeleting } =
    useDeleteReceivedIncome()
  const isPending = isReceiving || isDeleting
  const isReceived = income.receivedAmount !== undefined
  const { i18n, t } = useLingui()
  const receiveIncomeFormSchema = useMemo(
    () =>
      z.object({
        amount: z
          .number({ error: t`Requis` })
          .min(0.01, t`Le montant doit être supérieur à 0`),
        receivedAt: z.string().min(1, t`La date est requise`),
      }),
    [t]
  )
  type ReceiveIncomeFormValues = z.infer<typeof receiveIncomeFormSchema>

  const form = useForm<ReceiveIncomeFormValues>({
    resolver: zodResolver(receiveIncomeFormSchema),
    defaultValues: {
      amount: centsToEuros(income.receivedAmount ?? income.expectedAmount ?? 0),
      receivedAt:
        income.receivedAt?.toISOString().split('T')[0] ??
        getTodayAsInputValue(),
    },
  })

  function close() {
    form.reset()
    onOpenChange(false)
  }

  // The app's question can show up in the middle of a tap: only its buttons
  // close it.
  function keepReminderOpen(event: Event) {
    if (isReminder) event.preventDefault()
  }

  function handleSubmit(values: ReceiveIncomeFormValues) {
    receiveIncome(
      {
        incomeSourceId: income.incomeSourceId,
        year,
        month,
        amount: eurosToCents(values.amount),
        receivedAt: values.receivedAt,
      },
      { onSuccess: close }
    )
  }

  function handleDelete() {
    deleteReceivedIncome(
      { incomeSourceId: income.incomeSourceId, year, month },
      { onSuccess: close }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent
        className='sm:max-w-sm'
        onInteractOutside={keepReminderOpen}
        onEscapeKeyDown={keepReminderOpen}
      >
        <DialogHeader>
          <DialogTitle>
            {isReminder ? (
              <Trans>Avez-vous reçu « {income.label} » ?</Trans>
            ) : (
              income.label
            )}
          </DialogTitle>
          <DialogDescription>
            <Trans>
              Compte pour {i18n._(MONTH_MESSAGES[month - 1])} {year}, même si
              l&apos;argent est arrivé avant.
            </Trans>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='receive-income-form'
            onSubmit={form.handleSubmit(handleSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='amount'
              render={({ field }) => (
                <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                  <FormLabel className='col-span-2 text-end'>
                    <Trans>Montant reçu</Trans>
                  </FormLabel>
                  <div className='relative col-span-4'>
                    <FormControl>
                      <DecimalInput placeholder='1 384,17' {...field} />
                    </FormControl>
                    <span className='pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                      €
                    </span>
                  </div>
                  <FormMessage className='col-span-4 col-start-3' />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='receivedAt'
              render={({ field }) => (
                <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                  <FormLabel className='col-span-2 text-end'>
                    <Trans>Date de réception</Trans>
                  </FormLabel>
                  <FormControl>
                    <Input type='date' className='col-span-4' {...field} />
                  </FormControl>
                  <FormMessage className='col-span-4 col-start-3' />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          {isReminder && (
            <Button
              type='button'
              variant='outline'
              onClick={close}
              disabled={isPending}
            >
              <Trans>Pas encore</Trans>
            </Button>
          )}
          {isReceived && (
            <Button
              type='button'
              variant='outline'
              onClick={handleDelete}
              disabled={isPending}
            >
              <Trans>Pas encore reçu</Trans>
            </Button>
          )}
          <Button type='submit' form='receive-income-form' disabled={isPending}>
            {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            {isReminder ? <Trans>Oui, reçu</Trans> : <Trans>Enregistrer</Trans>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
