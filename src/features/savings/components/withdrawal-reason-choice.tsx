import { Trans } from '@lingui/react/macro'
import { ChoiceButtons } from '@/components/choice-buttons'
import { useGetRecurringCharges } from '@/features/subscriptions/api/subscriptions-api'
import { TRANSFER } from '../data/data'

// Every manual charge has its button, so they must all fit in one page.
const ALL_CHARGES = 100

type WithdrawalReasonChoiceProps = Omit<
  React.ComponentProps<typeof ChoiceButtons>,
  'options'
>

// The answers to "what is it for?": the active manual charges, so a new one
// shows up by itself, and the transfer between savings.
export function WithdrawalReasonChoice(props: WithdrawalReasonChoiceProps) {
  const { data } = useGetRecurringCharges({
    type: 'MANUAL',
    status: 'en cours',
    pageSize: ALL_CHARGES,
  })
  const options = (data?.data ?? []).map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  return (
    <ChoiceButtons
      options={[
        ...options,
        { value: TRANSFER, label: <Trans>Transfert banque ↔ espèces</Trans> },
      ]}
      {...props}
    />
  )
}
