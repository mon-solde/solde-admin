import { useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useLingui } from '@lingui/react/macro'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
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
import { Textarea } from '@/components/ui/textarea'
import { SelectDropdown } from '@/components/select-dropdown'
import {
  useAddTask,
  useGetVehicles,
  useUpdateTask,
} from '@/features/vehicles/api/vehicles-api'
import { type Task } from '@/features/vehicles/data/schema'

type TaskForm = { vehicleId: string; label: string }

type TasksActionDialogProps = {
  currentRow?: Task
  // Set on a vehicle's page: there is nothing to pick.
  fixedVehicleId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TasksActionDialog({
  currentRow,
  fixedVehicleId,
  open,
  onOpenChange,
}: TasksActionDialogProps) {
  const isEdit = !!currentRow
  const addTask = useAddTask()
  const updateTask = useUpdateTask()
  const isPending = addTask.isPending || updateTask.isPending
  const { t } = useLingui()
  const { data: vehiclesPage } = useGetVehicles({
    status: 'en cours',
    pageSize: 1000,
  })

  const formSchema = useMemo(
    () =>
      z.object({
        vehicleId: z.string().min(1, t`Choisir un véhicule`),
        label: z
          .string()
          .trim()
          .min(1, t`Le libellé est requis`),
      }),
    [t]
  )

  const defaultValues = {
    vehicleId: currentRow?.vehicleId ?? fixedVehicleId ?? '',
    label: currentRow?.label ?? '',
  }
  const form = useForm<TaskForm>({
    resolver: zodResolver(formSchema),
    defaultValues,
  })

  const onSubmit = ({ vehicleId, label }: TaskForm) => {
    const onSuccess = () => {
      toast.success(
        isEdit ? t`Chose à faire modifiée.` : t`Chose à faire ajoutée.`
      )
      form.reset()
      onOpenChange(false)
    }
    if (currentRow) {
      updateTask.mutate(
        { vehicleId, taskId: currentRow.id, label },
        { onSuccess }
      )
      return
    }
    addTask.mutate({ vehicleId, label }, { onSuccess })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? (
              <Trans>Modifier la chose à faire</Trans>
            ) : (
              <Trans>Ajouter une chose à faire</Trans>
            )}
          </DialogTitle>
          <DialogDescription>
            <Trans>Cliquez sur enregistrer une fois terminé.</Trans>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='task-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            {!isEdit && !fixedVehicleId && (
              <FormField
                control={form.control}
                name='vehicleId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Véhicule</Trans>
                    </FormLabel>
                    <SelectDropdown
                      isControlled
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={t`Choisir un véhicule`}
                      className='w-full'
                      items={(vehiclesPage?.data ?? []).map((v) => ({
                        label: v.name,
                        value: v.id,
                      }))}
                    />
                    <FormMessage />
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
                    <Trans>Libellé</Trans>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      submitOnEnter
                      placeholder={t`Ex : Radars de recul`}
                      autoComplete='off'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button type='submit' form='task-form' disabled={isPending}>
            {isPending ? t`Enregistrement...` : t`Enregistrer`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
