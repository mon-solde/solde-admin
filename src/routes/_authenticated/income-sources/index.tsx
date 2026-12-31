import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { IncomeSources } from '@/features/income-sources'

const incomeSourcesSearchSchema = z.object({
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
  // Kept optional so `navigate({ search: (prev) => ({ ...prev }) })` calls
  // elsewhere don't have to always carry `status`. Absent means "not
  // specified yet" here; the page treats that as 'en cours' — 'tous' is
  // its own explicit choice, only reachable by picking it.
  status: z.enum(['en cours', 'inactif', 'tous']).optional().catch(undefined),
  filter: z.string().optional().catch(''),
  sortBy: z.enum(['name', 'amount', 'expectedDay']).optional().catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
})

export const Route = createFileRoute('/_authenticated/income-sources/')({
  validateSearch: incomeSourcesSearchSchema,
  component: IncomeSources,
})
