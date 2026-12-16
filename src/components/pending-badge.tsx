import { Badge } from '@/components/ui/badge'

// "Still in your pocket" — shown wherever money has left (or reached) you
// without having landed where it's going yet.
export function PendingBadge({ children }: { children: React.ReactNode }) {
  return (
    <Badge className='border border-amber-200 bg-amber-100 text-amber-700 shadow-none hover:bg-amber-100'>
      {children}
    </Badge>
  )
}
