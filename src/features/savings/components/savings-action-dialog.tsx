import { useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Trans, useLingui } from '@lingui/react/macro'
import { Loader2 } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceButtons } from '@/components/choice-buttons'
import { SettledField } from '@/components/settled-field'
import {
  getTodayAsInputValue,
  type SavingsSource,
  toWithdrawalReason,
  TRANSFER,
} from '../data/data'
import { useSavings } from './savings-provider'
import { WithdrawalReasonChoice } from './withdrawal-reason-choice'

type AddMovementValues = {
  kind: 'addition' | 'withdrawal'
  source: SavingsSource
  amount: number
  label: string
  date: string
  isSettled: boolean
  // A charge id or TRANSFER, empty until answered. Only for a withdrawal.
  reason: string
}

type SavingsActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SavingsActionDialog({
  open,
  onOpenChange,
}: SavingsActionDialogProps) {
  const { addMovement, isAddingMovement } = useSavings()
  const { t } = useLingui()

  const addMovementSchema = useMemo(
    () =>
      z
        .object({
          kind: z.union([z.literal('addition'), z.literal('withdrawal')]),
          source: z.union([z.literal('bank'), z.literal('cash')]),
          amount: z.number({ error: t`Requis` }).min(0.01, t`Montant requis`),
          label: z.string().max(150, t`150 caractères maximum`),
          date: z.string().min(1, t`Date requise`),
          isSettled: z.boolean(),
          reason: z.string(),
        })
        .refine((v) => v.kind === 'addition' || v.reason !== '', {
          path: ['reason'],
          error: t`Choisissez une réponse`,
        })
        .refine((v) => v.kind === 'withdrawal' || v.label !== '', {
          path: ['label'],
          error: t`Libellé requis`,
        }),
    [t]
  )

  const form = useForm<AddMovementValues>({
    resolver: zodResolver(addMovementSchema),
    defaultValues: {
      kind: 'withdrawal',
      source: 'bank',
      amount: 0,
      label: '',
      date: getTodayAsInputValue(),
      isSettled: true,
      reason: '',
    },
  })

  const [kind, source, reason] = useWatch({
    control: form.control,
    name: ['kind', 'source', 'reason'],
  })
  // The envelopes of the charges live at the bank, so the account is only
  // asked when the user says it's another one.
  const [isChangingSource, setIsChangingSource] = useState(false)
  const isWithdrawal = kind === 'withdrawal'
  const isTransfer = isWithdrawal && reason === TRANSFER
  const isBankAssumed = isWithdrawal && !isTransfer && !isChangingSource

  function resetForm() {
    form.reset()
    setIsChangingSource(false)
  }

  function handleKindChange(value: AddMovementValues['kind']) {
    form.setValue('kind', value)
    handleReasonChange('')
  }

  // The other answers depend on this one, so they start over.
  function handleReasonChange(value: string) {
    form.setValue('reason', value, {
      shouldValidate: form.formState.isSubmitted,
    })
    form.setValue('source', 'bank')
    form.setValue('isSettled', value !== TRANSFER)
    setIsChangingSource(false)
  }

  function handleSubmit(values: AddMovementValues) {
    addMovement(
      {
        kind: values.kind,
        source: values.source,
        amount: values.amount,
        label: values.label || undefined,
        date: new Date(values.date),
        isSettled: values.isSettled,
        reason:
          values.kind === 'withdrawal'
            ? toWithdrawalReason(values.reason)
            : undefined,
      },
      {
        onSuccess: () => {
          resetForm()
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        resetForm()
        onOpenChange(state)
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            <Trans>Ajouter un mouvement</Trans>
          </DialogTitle>
          <DialogDescription>
            <Trans>Enregistrez un ajout ou retrait sur votre épargne.</Trans>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='savings-add-form'
            onSubmit={form.handleSubmit(handleSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='kind'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Trans>Type</Trans>
                  </FormLabel>
                  <Select onValueChange={handleKindChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='addition'>
                        <Trans>Ajout</Trans>
                      </SelectItem>
                      <SelectItem value='withdrawal'>
                        <Trans>Retrait</Trans>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isWithdrawal && (
              <FormField
                control={form.control}
                name='reason'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>C&apos;est pour quoi ?</Trans>
                    </FormLabel>
                    <FormControl>
                      <WithdrawalReasonChoice
                        value={field.value}
                        onValueChange={handleReasonChange}
                      />
                    </FormControl>
                    <FormMessage />
                    <p className='text-xs text-muted-foreground'>
                      <Trans>
                        Un nouvel abonnement ? Ajoutez-le plutôt dans{' '}
                        <Link to='/subscriptions' className='underline'>
                          vos charges
                        </Link>
                        .
                      </Trans>
                      <br />
                      <Trans>
                        Une dépense pour la voiture ? Notez-la sur{' '}
                        <Link to='/vehicles' className='underline'>
                          la page de la voiture
                        </Link>
                        .
                      </Trans>
                    </p>
                  </FormItem>
                )}
              />
            )}
            <div className='grid grid-cols-2 gap-3'>
              <FormField
                control={form.control}
                name='amount'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Montant</Trans>
                    </FormLabel>
                    <div className='relative'>
                      <FormControl>
                        <DecimalInput placeholder='0' {...field} />
                      </FormControl>
                      <span className='pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                        €
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='date'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Date</Trans>
                    </FormLabel>
                    <FormControl>
                      <Input type='date' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {isBankAssumed ? (
              <p className='text-sm text-muted-foreground'>
                <Trans>Pris dans votre épargne en banque.</Trans>{' '}
                <button
                  type='button'
                  className='text-foreground underline'
                  onClick={() => setIsChangingSource(true)}
                >
                  <Trans>Changer</Trans>
                </button>
              </p>
            ) : (
              <FormField
                control={form.control}
                name='source'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {!isWithdrawal ? (
                        <Trans>Compte</Trans>
                      ) : isTransfer ? (
                        <Trans>De</Trans>
                      ) : (
                        <Trans>Pris dans</Trans>
                      )}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='bank'>
                          <Trans>Banque</Trans>
                        </SelectItem>
                        <SelectItem value='cash'>
                          <Trans>Espèces</Trans>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {isWithdrawal && reason !== '' && (
              <FormField
                control={form.control}
                name='isSettled'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Où est l&apos;argent maintenant ?</Trans>
                    </FormLabel>
                    <FormControl>
                      <ChoiceButtons
                        value={field.value ? 'arrived' : 'on-me'}
                        onValueChange={(value) =>
                          field.onChange(value === 'arrived')
                        }
                        options={[
                          {
                            value: 'on-me',
                            label: <Trans>Encore sur moi</Trans>,
                          },
                          {
                            value: 'arrived',
                            label: !isTransfer ? (
                              <Trans>Déjà payé</Trans>
                            ) : source === 'cash' ? (
                              <Trans>À la banque</Trans>
                            ) : (
                              <Trans>Dans mes espèces</Trans>
                            ),
                          },
                        ]}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name='label'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isWithdrawal ? (
                      <Trans>Précision (optionnel)</Trans>
                    ) : (
                      <Trans>Libellé</Trans>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      submitOnEnter
                      placeholder={
                        isWithdrawal
                          ? t`Ex : casque`
                          : t`Ex : prime, vente d'occasion...`
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!isWithdrawal && (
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
                        Décochez si vous avez reçu l&apos;argent mais pas encore
                        déposé : il n&apos;est pas encore dans l&apos;épargne.
                      </Trans>
                    }
                  />
                )}
              />
            )}
          </form>
        </Form>
        <DialogFooter>
          <Button
            type='submit'
            form='savings-add-form'
            disabled={isAddingMovement}
          >
            {isAddingMovement && (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            )}
            <Trans>Enregistrer</Trans>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
