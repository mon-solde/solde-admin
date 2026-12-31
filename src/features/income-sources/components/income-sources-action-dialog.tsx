import { useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useLingui } from '@lingui/react/macro'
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
import { CurrentMonthCheckbox } from '@/components/current-month-checkbox'
import {
  useCreateIncomeSource,
  useUpdateIncomeSource,
} from '../api/income-sources-api'
import { type IncomeSource } from '../data/schema'

type IncomeSourcesActionDialogProps = {
  currentRow?: IncomeSource
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function IncomeSourcesActionDialog({
  currentRow,
  open,
  onOpenChange,
}: IncomeSourcesActionDialogProps) {
  const { t } = useLingui()
  const isEdit = !!currentRow
  const createSource = useCreateIncomeSource()
  const updateSource = useUpdateIncomeSource()
  const isPending = createSource.isPending || updateSource.isPending

  // Rebuilt whenever the active language changes — otherwise these
  // messages would stay frozen in whichever language was active when the
  // component first rendered.
  const incomeSourceFormSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t`Le nom est requis`),
        amount: z
          .number({ error: t`Requis` })
          .min(0.01, t`Le montant doit être supérieur à 0`),
        expectedDay: z
          .number({ error: t`Requis` })
          .min(1, t`Min 1`)
          .max(31, t`Max 31`)
          // null, not undefined: react-hook-form shows the default value again
          // for undefined, so the day could never be cleared.
          .nullable(),
      }),
    [t]
  )
  type IncomeSourceFormValues = z.infer<typeof incomeSourceFormSchema>

  const [appliesToCurrentMonth, setAppliesToCurrentMonth] = useState(true)

  const form = useForm<IncomeSourceFormValues>({
    resolver: zodResolver(incomeSourceFormSchema),
    defaultValues: currentRow
      ? {
          name: currentRow.name,
          amount: centsToEuros(currentRow.amount),
          expectedDay: currentRow.expectedDay ?? null,
        }
      : {
          name: '',
          amount: 0,
          expectedDay: null,
        },
  })

  function handleSubmit(values: IncomeSourceFormValues) {
    const payload = {
      name: values.name,
      amount: eurosToCents(values.amount),
      expectedDay: values.expectedDay ?? undefined,
    }
    const close = () => {
      form.reset()
      onOpenChange(false)
    }

    if (currentRow) {
      updateSource.mutate(
        { id: currentRow.id, ...payload },
        { onSuccess: close }
      )
      return
    }

    createSource.mutate(
      { ...payload, appliesToCurrentMonth },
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
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? (
              <Trans>Modifier le revenu mensuel</Trans>
            ) : (
              <Trans>Nouveau revenu mensuel</Trans>
            )}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? (
              <Trans>
                Le mois en cours et les mois passés ne changent pas — la
                modification compte à partir du mois prochain.
              </Trans>
            ) : (
              <Trans>
                Renseignez les informations du nouveau revenu mensuel.
              </Trans>
            )}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            id='income-source-form'
            onSubmit={form.handleSubmit(handleSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                  <FormLabel className='col-span-2 text-end'>
                    <Trans>Nom</Trans>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t`Salaire`}
                      className='col-span-4'
                      autoComplete='off'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className='col-span-4 col-start-3' />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='amount'
              render={({ field }) => (
                <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                  <FormLabel className='col-span-2 text-end'>
                    <Trans>Montant</Trans>
                  </FormLabel>
                  <div className='relative col-span-4'>
                    <FormControl>
                      <DecimalInput placeholder='0,00' {...field} />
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
              name='expectedDay'
              render={({ field }) => (
                <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                  <FormLabel className='col-span-2 text-end'>
                    <Trans>Jour prévu</Trans>
                  </FormLabel>
                  <div className='relative col-span-4'>
                    <FormControl>
                      <Input
                        type='number'
                        min='1'
                        max='31'
                        placeholder={t`Facultatif`}
                        {...field}
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ''
                              ? null
                              : e.target.valueAsNumber
                          )
                        }
                      />
                    </FormControl>
                    <span className='pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                      <Trans>/ mois</Trans>
                    </span>
                  </div>
                  <FormMessage className='col-span-4 col-start-3' />
                </FormItem>
              )}
            />

            {!isEdit && (
              <div className='grid grid-cols-6 items-center gap-x-4 gap-y-1'>
                <div className='col-span-4 col-start-3'>
                  <CurrentMonthCheckbox
                    checked={appliesToCurrentMonth}
                    onCheckedChange={setAppliesToCurrentMonth}
                  />
                </div>
              </div>
            )}
          </form>
        </Form>

        <DialogFooter>
          <Button type='submit' form='income-source-form' disabled={isPending}>
            {isPending ? (
              <Trans>Enregistrement…</Trans>
            ) : isEdit ? (
              <Trans>Enregistrer</Trans>
            ) : (
              <Trans>Créer le revenu</Trans>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
