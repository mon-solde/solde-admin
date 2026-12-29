import { useMemo, useState } from 'react'
import { z } from 'zod'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { type MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'
import {
  Plus,
  Trash2,
  Banknote,
  Landmark,
  SplitSquareHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDayMonthYear } from '@/lib/dates'
import { formatEuros } from '@/lib/money'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@/components/ui/card'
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
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { PendingBadge } from '@/components/pending-badge'
import { SettledField } from '@/components/settled-field'

type SourceType = 'bank' | 'cash' | 'both'

type PaymentRecord = {
  id: string
  amount: number
  date: Date
  note?: string | null
  // false = received but not yet deposited into savings.
  isSettled?: boolean
}

type PaymentDrawerSubmitData = {
  amount: number
  date: string
  note?: string
  source: 'BANK' | 'CASH' | 'BOTH'
  bankSplitAmount?: number
  isSettled: boolean
}

type PaymentDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  amountDue: number
  amountPaid: number
  remaining: number
  repayments: PaymentRecord[]
  isPending: boolean
  sourceSelectorLabel?: string
  paidLabel?: string
  remainingLabel?: string
  // Shown before recording a payment larger than what's still owed —
  // receives the already-formatted excess (e.g. "20,00 €").
  overpaymentWarning: (formattedExcess: string) => React.ReactNode
  onSubmit: (data: PaymentDrawerSubmitData) => void
  onDeleteRepayment?: (repaymentId: string) => void
  // Only when the money lands in the user's own savings (a debt they lent):
  // asks whether it has already been deposited, and lets them confirm it
  // later from the history.
  showSettledField?: boolean
  onDepositRepayment?: (repaymentId: string) => void
  // Replaces the form entirely — nothing can be paid right now, for this
  // reason.
  blockedMessage?: React.ReactNode
}

const SOURCE_OPTIONS: {
  value: SourceType
  label: MessageDescriptor
  icon: React.ElementType
}[] = [
  { value: 'bank', label: msg`Banque`, icon: Landmark },
  { value: 'cash', label: msg`Espèces`, icon: Banknote },
  { value: 'both', label: msg`Les deux`, icon: SplitSquareHorizontal },
]

export function PaymentDrawer({
  open,
  onOpenChange,
  title,
  description,
  amountDue,
  amountPaid,
  remaining,
  repayments,
  isPending,
  sourceSelectorLabel,
  paidLabel,
  remainingLabel,
  overpaymentWarning,
  onSubmit,
  onDeleteRepayment,
  showSettledField,
  onDepositRepayment,
  blockedMessage,
}: PaymentDrawerProps) {
  const [sourceType, setSourceType] = useState<SourceType | null>(null)
  // A payment above what's still owed, waiting for the user to confirm it
  // in the dialog before it's actually submitted.
  const [pendingOverpayment, setPendingOverpayment] =
    useState<PaymentDrawerSubmitData | null>(null)
  const { i18n, t } = useLingui()

  const formSchema = useMemoFormSchema(t)
  type PaymentForm = z.infer<typeof formSchema>

  const progression = Math.min(100, (amountPaid / amountDue) * 100)

  const form = useForm<PaymentForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      date: format(new Date(), 'yyyy-MM-dd'),
      note: '',
      bankSplit: 0,
      isSettled: true,
    },
  })

  const amount = form.watch('amount') || 0
  const bankSplit = form.watch('bankSplit') || 0
  const cashComputed = Math.max(0, amount - bankSplit)

  const handleReset = () => {
    setSourceType(null)
    form.reset({
      amount: 0,
      date: format(new Date(), 'yyyy-MM-dd'),
      note: '',
      bankSplit: 0,
      isSettled: true,
    })
  }

  // Undeposited payments don't count as repaid yet, but they were received:
  // the overpayment warning has to take them into account.
  const pendingAmount = repayments
    .filter((r) => r.isSettled === false)
    .reduce((sum, r) => sum + r.amount, 0)
  const stillExpected = Math.max(
    0,
    Math.round((remaining - pendingAmount) * 100) / 100
  )

  const handleSubmit = (data: PaymentForm) => {
    if (!sourceType) {
      toast.error(t`Veuillez indiquer où va cet argent.`)
      return
    }
    if (sourceType === 'both') {
      const split = data.bankSplit ?? 0
      if (split <= 0 || split >= data.amount) {
        toast.error(
          t`Le montant Banque doit être compris entre 0 et le montant versé.`
        )
        return
      }
    }

    const payment: PaymentDrawerSubmitData = {
      amount: data.amount,
      date: data.date,
      note: data.note || undefined,
      source:
        sourceType === 'bank'
          ? 'BANK'
          : sourceType === 'cash'
            ? 'CASH'
            : 'BOTH',
      bankSplitAmount:
        sourceType === 'both' ? (data.bankSplit ?? 0) : undefined,
      isSettled: showSettledField ? data.isSettled : true,
    }
    if (data.amount > stillExpected) {
      setPendingOverpayment(payment)
      return
    }
    onSubmit(payment)
  }

  // Rounded to the cent: euros are floats here, and 750 - 730.1 would
  // otherwise show up as 19.899999999999977.
  const overpaymentExcess = pendingOverpayment
    ? Math.round((pendingOverpayment.amount - stillExpected) * 100) / 100
    : 0

  const sortedRepayments = [...repayments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) handleReset()
        onOpenChange(v)
      }}
    >
      <SheetContent className='flex w-full flex-col sm:w-3/4 sm:max-w-sm'>
        <SheetHeader className='text-start'>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription asChild>
            <span>{description}</span>
          </SheetDescription>
        </SheetHeader>

        <div className='flex flex-col gap-4 overflow-y-auto px-4'>
          {/* Progression */}
          <div className='space-y-3 rounded-lg border p-4'>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>
                {paidLabel ?? <Trans>Remboursé</Trans>}
              </span>
              <span className='font-semibold tabular-nums'>
                {formatEuros(amountPaid, i18n.locale)} /{' '}
                {formatEuros(amountDue, i18n.locale)}
              </span>
            </div>
            <div className='h-2 w-full overflow-hidden rounded-full bg-secondary'>
              <div
                className='h-full rounded-full bg-primary transition-all'
                style={{ width: `${progression}%` }}
              />
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>
                {remainingLabel ?? <Trans>Reste à régler</Trans>}
              </span>
              <Badge variant={remaining === 0 ? 'default' : 'secondary'}>
                {formatEuros(remaining, i18n.locale)}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Formulaire */}
          <div>
            <p className='mb-3 text-sm font-medium'>
              <Trans>Enregistrer un versement</Trans>
            </p>
            {blockedMessage ? (
              <p className='rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800'>
                {blockedMessage}
              </p>
            ) : (
              <Form {...form}>
                <form
                  id='payment-form'
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className='space-y-4'
                >
                  <FormField
                    control={form.control}
                    name='amount'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Trans>Montant (€)</Trans>
                        </FormLabel>
                        <FormControl>
                          <DecimalInput {...field} placeholder='0,00' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Card className='gap-3 border-0 bg-transparent p-0 shadow-none'>
                    <Label className='text-xs text-muted-foreground'>
                      {sourceSelectorLabel ?? <Trans>Où va cet argent ?</Trans>}
                    </Label>
                    <Card className='grid grid-cols-3 gap-2 rounded-none border-0 bg-transparent p-0 shadow-none'>
                      {SOURCE_OPTIONS.map(({ value, label, icon: Icon }) => (
                        <Card
                          key={value}
                          onClick={() => setSourceType(value)}
                          className={cn(
                            'cursor-pointer gap-0 rounded-xl border-2 py-0 shadow-none transition-all',
                            sourceType === value
                              ? 'border-zinc-900 bg-zinc-900'
                              : 'border-muted hover:border-zinc-400'
                          )}
                        >
                          <CardContent className='flex flex-col items-center gap-1.5 p-3'>
                            <Icon
                              size={16}
                              strokeWidth={2}
                              className={
                                sourceType === value
                                  ? 'text-white'
                                  : 'text-muted-foreground'
                              }
                            />
                            <Label
                              className={cn(
                                'cursor-pointer text-xs font-medium',
                                sourceType === value ? 'text-white' : ''
                              )}
                            >
                              {i18n._(label)}
                            </Label>
                          </CardContent>
                        </Card>
                      ))}
                    </Card>

                    {sourceType === 'both' && (
                      <Card className='gap-3 border-0 bg-transparent p-0 shadow-none'>
                        <FormField
                          control={form.control}
                          name='bankSplit'
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='flex items-center gap-1.5'>
                                <Landmark size={13} /> <Trans>Banque (€)</Trans>
                              </FormLabel>
                              <FormControl>
                                <DecimalInput {...field} placeholder='0,00' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Card className='gap-0 rounded-lg p-0 shadow-none'>
                          <CardContent className='flex items-center justify-between px-3 py-2.5'>
                            <CardDescription className='flex items-center gap-1.5'>
                              <Banknote size={13} /> <Trans>Espèces</Trans>
                            </CardDescription>
                            <CardTitle className='text-sm font-semibold tabular-nums'>
                              {formatEuros(cashComputed, i18n.locale)}
                            </CardTitle>
                          </CardContent>
                        </Card>
                      </Card>
                    )}
                  </Card>

                  <FormField
                    control={form.control}
                    name='date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Trans>Date</Trans>
                        </FormLabel>
                        <FormControl>
                          <Input {...field} type='date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {showSettledField && (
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
                              Décochez si vous avez reçu l&apos;argent mais pas
                              encore déposé : le versement ne comptera
                              qu&apos;une fois déposé.
                            </Trans>
                          }
                        />
                      )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name='note'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Trans>Note (optionnel)</Trans>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder={t`Ex : virement, espèces...`}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type='submit'
                    className='w-full space-x-1'
                    disabled={isPending}
                  >
                    <Plus size={16} />
                    <span>
                      {isPending ? (
                        <Trans>Enregistrement...</Trans>
                      ) : (
                        <Trans>Ajouter le versement</Trans>
                      )}
                    </span>
                  </Button>
                </form>
              </Form>
            )}
          </div>

          <Separator />

          {/* Historique */}
          <div>
            <p className='mb-3 text-sm font-medium'>
              <Trans>
                Historique (
                <Plural
                  value={repayments.length}
                  one='# versement'
                  other='# versements'
                />
                )
              </Trans>
            </p>
            {sortedRepayments.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                <Trans>Aucun versement enregistré pour l&apos;instant.</Trans>
              </p>
            ) : (
              <ul className='space-y-2'>
                {sortedRepayments.map((r) => (
                  <li
                    key={r.id}
                    className='flex items-start justify-between rounded-md border px-3 py-2 text-sm'
                  >
                    <div className='flex items-center gap-2'>
                      <Banknote className='size-4 shrink-0 text-muted-foreground' />
                      <div>
                        <p className='font-medium tabular-nums'>
                          {formatEuros(r.amount, i18n.locale)}
                        </p>
                        {r.note && (
                          <p className='text-xs wrap-anywhere whitespace-pre-wrap text-muted-foreground'>
                            {r.note}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      {r.isSettled === false && (
                        <>
                          <PendingBadge>
                            <Trans>Pas encore déposé</Trans>
                          </PendingBadge>
                          {onDepositRepayment && (
                            <Button
                              type='button'
                              variant='ghost'
                              size='sm'
                              className='h-6 px-2 text-xs'
                              onClick={() => onDepositRepayment(r.id)}
                            >
                              <Trans>Déposé</Trans>
                            </Button>
                          )}
                        </>
                      )}
                      <span className='text-xs text-muted-foreground'>
                        {formatDayMonthYear(new Date(r.date), i18n.locale)}
                      </span>
                      {onDeleteRepayment && (
                        <button
                          type='button'
                          onClick={() => onDeleteRepayment(r.id)}
                          className='text-muted-foreground hover:text-destructive'
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>
              <Trans>Fermer</Trans>
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>

      <ConfirmDialog
        open={pendingOverpayment !== null}
        onOpenChange={(v) => {
          if (!v) setPendingOverpayment(null)
        }}
        title={t`Montant supérieur au reste à régler`}
        desc={
          <>{overpaymentWarning(formatEuros(overpaymentExcess, i18n.locale))}</>
        }
        confirmText={t`Oui, enregistrer`}
        handleConfirm={() => {
          if (pendingOverpayment) onSubmit(pendingOverpayment)
          setPendingOverpayment(null)
        }}
      />
    </Sheet>
  )
}

// Rebuilt whenever the active language changes — otherwise these messages
// would stay frozen in whichever language was active when the component
// first rendered.
function useMemoFormSchema(t: ReturnType<typeof useLingui>['t']) {
  return useMemo(
    () =>
      z.object({
        amount: z.number().positive(t`Le montant doit être positif.`),
        date: z.string().min(1, t`La date est requise.`),
        note: z.string().optional(),
        bankSplit: z.number().min(0).optional(),
        isSettled: z.boolean(),
      }),
    [t]
  )
}
