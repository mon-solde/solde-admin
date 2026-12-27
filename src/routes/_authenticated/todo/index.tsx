import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Todo } from '@/features/todo'

const todoSearchSchema = z.object({
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
  filter: z.string().optional().catch(''),
  // Absent means 'à faire'.
  status: z.enum(['à faire', 'faites', 'toutes']).optional().catch(undefined),
  vehicleId: z.string().optional().catch(''),
  sortBy: z
    .enum(['label', 'vehicleName', 'createdAt'])
    .optional()
    .catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
})

export const Route = createFileRoute('/_authenticated/todo/')({
  validateSearch: todoSearchSchema,
  component: Todo,
})
