import { Trans, useLingui } from '@lingui/react/macro'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { centsToEuros, eurosToCents, formatEuros } from '@/lib/money'
import { PaymentDrawer } from '@/components/payment-drawer'
import {
  useAddRepayment,
  useDeleteRepayment,
  useDepositRepayment,
  useGetDettes,
} from '../api/dettes-api'
import { type Dette } from '../data/schema'

type DettesRemboursementsDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Dette
}

export function DettesRemboursementsDrawer({
  open,
  onOpenChange,
  currentRow,
}: DettesRemboursementsDrawerProps) {
  const addRepayment = useAddRepayment()
  const deleteRepayment = useDeleteRepayment()
  const depositRepayment = useDepositRepayment()
  const { i18n, t } = useLingui()
  // Not a table — this only needs to look up one debt by id after a
  // mutation, so it asks for every debt (no status filter, a generous page
  // size) rather than relying on whatever page/filters the table happens
  // to be on, which could easily not contain this debt.
  const { data: page } = useGetDettes({ status: 'tous', pageSize: 1000 })
  const { auth } = useAuthStore()
  const accountNo = auth.user?.accountNo ?? ''
  const dette = page?.data.find((d) => d.id === currentRow.id) ?? currentRow
  const isLender = dette.role === 'lent'
  const vous = t`Vous`
  const lenderLabel = dette.lenderId === accountNo ? vous : dette.lenderName
  const borrowerLabel =
    dette.borrowerId === accountNo ? vous : dette.borrowerName

  return (
    <PaymentDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t`Remboursements`}
      description={
        <Trans>
          <strong>{lenderLabel}</strong> a prêté{' '}
          <strong>
            {formatEuros(centsToEuros(dette.amount), i18n.locale)}
          </strong>{' '}
          à <strong>{borrowerLabel}</strong>
        </Trans>
      }
      amountDue={centsToEuros(dette.amount)}
      amountPaid={centsToEuros(dette.totalRepaid)}
      remaining={centsToEuros(dette.remaining)}
      repayments={dette.repayments.map((r) => ({
        ...r,
        amount: centsToEuros(r.amount),
      }))}
      isPending={addRepayment.isPending}
      onDeleteRepayment={(repaymentId) =>
        deleteRepayment.mutate(
          { debtId: dette.id, repaymentId },
          {
            onSuccess: () => toast.success(t`Versement supprimé.`),
          }
        )
      }
      // A repayment reverses the original debt's money direction: on a debt
      // you lent, the repayment flows back to you (same question as
      // borrowing — "où va l'argent"), and vice versa. See the create-debt
      // form (dettes-mutate-drawer.tsx) for the non-reversed version of this
      // question.
      sourceSelectorLabel={
        isLender
          ? t`Où avez-vous reçu cet argent ?`
          : t`D'où vient cet argent ?`
      }
      showSettledField={isLender}
      onDepositRepayment={
        isLender
          ? (repaymentId) =>
              depositRepayment.mutate(
                { debtId: dette.id, repaymentId },
                {
                  onSuccess: () => toast.success(t`Versement mis à jour.`),
                }
              )
          : undefined
      }
      blockedMessage={
        dette.isSettled ? undefined : (
          <Trans>
            L&apos;argent de ce prêt n&apos;a pas encore été remis : confirmez
            la remise avant d&apos;enregistrer un remboursement.
          </Trans>
        )
      }
      paidLabel={t`Remboursé`}
      remainingLabel={t`Reste à régler`}
      overpaymentWarning={(excess) =>
        isLender ? (
          <Trans>
            <strong>{borrowerLabel}</strong> va vous rembourser{' '}
            <strong>{excess}</strong> de plus que ce qu&apos;il vous doit.
            Êtes-vous sûr ?
          </Trans>
        ) : (
          <Trans>
            Vous allez rembourser <strong>{excess}</strong> de plus que ce que
            vous devez à <strong>{lenderLabel}</strong>. Êtes-vous sûr ?
          </Trans>
        )
      }
      onSubmit={(data) =>
        addRepayment.mutate(
          {
            debtId: dette.id,
            ...data,
            amount: eurosToCents(data.amount),
            bankSplitAmount:
              data.bankSplitAmount !== undefined
                ? eurosToCents(data.bankSplitAmount)
                : undefined,
          },
          {
            onSuccess: () => toast.success(t`Versement enregistré.`),
          }
        )
      }
    />
  )
}
