import { Trans, useLingui } from '@lingui/react/macro'
import { centsToEuros, formatEuros } from '@/lib/money'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type SubscriptionTotals } from '../data/schema'

type SubscriptionsOverviewCardsProps = {
  totals: SubscriptionTotals
}

export function SubscriptionsOverviewCards({
  totals,
}: SubscriptionsOverviewCardsProps) {
  const { i18n } = useLingui()

  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Total automatique</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-2xl font-bold'>
            {formatEuros(centsToEuros(totals.automatic), i18n.locale)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Total manuel</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-2xl font-bold'>
            {formatEuros(centsToEuros(totals.manual), i18n.locale)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm font-medium text-muted-foreground'>
            <Trans>Total général</Trans>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-2xl font-bold'>
            {formatEuros(centsToEuros(totals.total), i18n.locale)}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
