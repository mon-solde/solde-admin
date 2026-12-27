import { z } from 'zod'

const vehicleStatusSchema = z.union([z.literal('ACTIVE'), z.literal('SOLD')])

const vehicleParticipantSchema = z.object({
  contactId: z.string(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  profitShare: z.number().min(0).max(100),
})

export const vehicleSchema = z.object({
  id: z.string(),
  name: z.string(),
  purchaseDate: z.coerce.date(),
  purchasePrice: z.coerce.number(),
  status: vehicleStatusSchema,
  totalExpenses: z.coerce.number(),
  participants: z.array(vehicleParticipantSchema),
  ownerProfitShare: z.coerce.number().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})
export type Vehicle = z.infer<typeof vehicleSchema>

export const vehiclesPageSchema = z.object({
  data: z.array(vehicleSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
})
export type VehiclesPage = z.infer<typeof vehiclesPageSchema>

export const expensePayerSchema = z.object({
  payerId: z.string(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  amount: z.coerce.number().min(0),
  source: z.union([z.literal('BANK'), z.literal('CASH')]).nullable(),
  // false = money already withdrawn from savings but not yet paid out — left
  // out of every total until it's settled. Always true for a contact.
  isSettled: z.boolean(),
  imputedToId: z.string().nullable().optional(),
  imputedToFirstName: z.string().nullable().optional(),
  imputedToLastName: z.string().nullable().optional(),
})
export type ExpensePayer = z.infer<typeof expensePayerSchema>

export const vehicleTaskSchema = z.object({
  id: z.string(),
  label: z.string(),
  createdAt: z.coerce.date(),
  // null = still to do
  doneAt: z.coerce.date().nullable(),
  expenseId: z.string().nullable(),
})
export type VehicleTask = z.infer<typeof vehicleTaskSchema>

// A row of the to-do table.
export const taskSchema = z.object({
  id: z.string(),
  label: z.string(),
  vehicleId: z.string(),
  vehicleName: z.string(),
  createdAt: z.coerce.date(),
  doneAt: z.coerce.date().nullable(),
})
export type Task = z.infer<typeof taskSchema>

export const tasksPageSchema = z.object({
  data: z.array(taskSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
})

export const expenseSchema = z.object({
  id: z.string(),
  vehicleId: z.string().optional(),
  label: z.string(),
  date: z.coerce.date(),
  createdAt: z.coerce.date(),
  totalAmount: z.coerce.number().min(0),
  payers: z.array(expensePayerSchema),
  tasks: z.array(z.object({ id: z.string(), label: z.string() })).default([]),
})
export type Expense = z.infer<typeof expenseSchema>

export const vehicleEventSchema = z.object({
  id: z.string(),
  note: z.string(),
  createdAt: z.coerce.date(),
})
export type VehicleEvent = z.infer<typeof vehicleEventSchema>

const participantSummarySchema = z.object({
  contactId: z.string(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  profitShare: z.coerce.number(),
  totalInvested: z.coerce.number(),
  profitFromSale: z.coerce.number().nullable(),
  amountToReceive: z.coerce.number().nullable(),
})

const ownerSummarySchema = z.object({
  profitShare: z.coerce.number(),
  totalInvested: z.coerce.number(),
  profitFromSale: z.coerce.number().nullable(),
  amountToReceive: z.coerce.number().nullable(),
})

export const vehicleDetailSchema = vehicleSchema.extend({
  totalExpenses: z.coerce.number().optional().default(0),
  expenses: z.array(expenseSchema),
  events: z.array(vehicleEventSchema).default([]),
  tasks: z.array(vehicleTaskSchema).default([]),
  soldVehicle: z
    .object({
      salePrice: z.coerce.number(),
      soldAt: z.coerce.date(),
      cashierId: z.string(),
      isSettled: z.boolean(),
    })
    .nullable(),
  unsettledPayments: z.object({
    count: z.number(),
    amount: z.coerce.number(),
  }),
  financialSummary: z.object({
    totalExpenses: z.coerce.number(),
    profit: z.coerce.number().nullable(),
    cashierId: z.string().nullable(),
    owner: ownerSummarySchema,
    participants: z.array(participantSummarySchema),
  }),
})
export type VehicleDetail = z.infer<typeof vehicleDetailSchema>
