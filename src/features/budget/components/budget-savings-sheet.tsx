import { useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useLingui } from '@lingui/react/macro'
import { formatDayMonth } from '@/lib/dates'
import { centsToEuros, formatEuros } from '@/lib/money'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { DecimalInput } from '@/components/ui/decimal-input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PendingBadge } from '@/components/pending-badge'
import { SettledField } from '@/components/settled-field'
import { getTodayAsInputValue, MONTH_MESSAGES } from '../data/data'
import {
  type BudgetSavingsWithdrawal,
  type SavingsDestination,
} from '../data/schema'

type BudgetSavingsSheetProps = {
  savingsWithdrawals: BudgetSavingsWithdrawal[]
  totalSaved: number
  availableForSavings: number
  month: number
  year: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddWithdrawal: (withdrawal: {
    amount: number
    destination: SavingsDestination
    withdrawalDate: Date
    isSettled: boolean
  }) => void
  onDepositWithdrawal: (withdrawalId: string) => void
}

export function BudgetSavingsSheet({
  savingsWithdrawals,
  totalSaved,
  availableForSavings,
  month,
  year,
  open,
  onOpenChange,
  onAddWithdrawal,
  onDepositWithdrawal,
}: BudgetSavingsSheetProps) {
  const { i18n, t } = useLingui()
  const addWithdrawalFormSchema = useMemo(
    () =>
      z.object({
        amount: z.number({ error: t`Requis` }).min(0.01, t`Montant requis`),
        destination: z.union([z.literal('BANK'), z.literal('CASH')]),
        withdrawalDate: z.string().min(1, t`Date requise`),
        isSettled: z.boolean(),
      }),
    [t]
  )
  type AddWithdrawalFormValues = z.infer<typeof addWithdrawalFormSchema>

  const form = useForm<AddWithdrawalFormValues>({
    resolver: zodResolver(addWithdrawalFormSchema),
    defaultValues: {
      amount: 0,
      destination: 'BANK',
      withdrawalDate: getTodayAsInputValue(),
      isSettled: true,
    },
  })

  const progressPercent =
    availableForSavings > 0
      ? Math.min((totalSaved / availableForSavings) * 100, 100)
      : 0

  function handleSubmit(values: AddWithdrawalFormValues) {
    onAddWithdrawal({
      amount: values.amount,
      destination: values.destination,
      withdrawalDate: new Date(values.withdrawalDate),
      isSettled: values.isSettled,
    })
    form.reset({
      amount: 0,
      destination: 'BANK',
      withdrawalDate: getTodayAsInputValue(),
      isSettled: true,
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-md'>
        <SheetHeader className='pb-4'>
          <SheetTitle>
            <Trans>Épargne mise de côté</Trans>
          </SheetTitle>
          <SheetDescription>
            <Trans>
              {i18n._(MONTH_MESSAGES[month - 1])} {year} · Disponible :{' '}
              {formatEuros(centsToEuros(availableForSavings), i18n.locale)}
            </Trans>
          </SheetDescription>
        </SheetHeader>

        <div className='space-y-2 pb-4'>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>
              <Trans>
                {formatEuros(centsToEuros(totalSaved), i18n.locale)} retirés
              </Trans>
            </span>
            <span
              className={cn(
                'font-medium',
                progressPercent >= 100 ? 'text-green-600' : 'text-amber-600'
              )}
            >
              {Math.round(progressPercent)}%
            </span>
          </div>
          <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
            <div
              className={cn(
                'h-2 rounded-full transition-all',
                progressPercent >= 100 ? 'bg-green-500' : 'bg-amber-400'
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <Separator />

        <div className='flex-1 overflow-y-auto py-4'>
          {savingsWithdrawals.length === 0 ? (
            <p className='text-center text-sm text-muted-foreground'>
              <Trans>Aucun retrait enregistré</Trans>
            </p>
          ) : (
            <div className='space-y-3'>
              {savingsWithdrawals.map((w) => (
                <div
                  key={w.id}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <div>
                    <p className='text-sm font-medium'>
                      <Trans>
                        Retiré le {formatDayMonth(w.date, i18n.locale)}
                      </Trans>
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {w.source === 'BANK' ? (
                        <Trans>Banque</Trans>
                      ) : (
                        <Trans>Espèces</Trans>
                      )}
                    </p>
                  </div>
                  <div className='flex items-center gap-2'>
                    {!w.isSettled && (
                      <>
                        <PendingBadge>
                          <Trans>Pas encore déposé</Trans>
                        </PendingBadge>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='h-6 px-2 text-xs'
                          onClick={() => onDepositWithdrawal(w.id)}
                        >
                          <Trans>Déposé</Trans>
                        </Button>
                      </>
                    )}
                    <span className='font-semibold text-green-600'>
                      {formatEuros(centsToEuros(w.amount), i18n.locale)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        <div className='pt-4'>
          <p className='mb-3 text-sm font-medium'>
            <Trans>Enregistrer un retrait</Trans>
          </p>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-3'
            >
              <div className='flex gap-2'>
                <FormField
                  control={form.control}
                  name='amount'
                  render={({ field }) => (
                    <FormItem className='flex-1 space-y-1'>
                      <FormLabel className='text-xs'>
                        <Trans>Montant</Trans>
                      </FormLabel>
                      <FormControl>
                        <div className='relative'>
                          <DecimalInput placeholder='0' {...field} />
                          <span className='pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                            €
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='destination'
                  render={({ field }) => (
                    <FormItem className='flex-1 space-y-1'>
                      <FormLabel className='text-xs'>
                        <Trans>Destination</Trans>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='BANK'>
                            <Trans>Banque</Trans>
                          </SelectItem>
                          <SelectItem value='CASH'>
                            <Trans>Espèces</Trans>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='withdrawalDate'
                  render={({ field }) => (
                    <FormItem className='flex-1 space-y-1'>
                      <FormLabel className='text-xs'>
                        <Trans>Date du retrait</Trans>
                      </FormLabel>
                      <FormControl>
                        <Input type='date' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name='isSettled'
                render={({ field }) => (
                  <SettledField
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    label={<Trans>Argent déjà déposé</Trans>}
                    description={
                      <Trans>
                        Décochez si vous avez mis l&apos;argent de côté mais pas
                        encore déposé : il n&apos;est pas encore dans
                        l&apos;épargne.
                      </Trans>
                    }
                  />
                )}
              />
              <Button type='submit' className='w-full'>
                <Trans>Enregistrer</Trans>
              </Button>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
