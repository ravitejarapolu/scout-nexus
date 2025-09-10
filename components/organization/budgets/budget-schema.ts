import { z } from "zod"

export const budgetSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  glAccountId: z.string(),
  glCode: z.string(),
  glAccountTitle: z.string(),
  periodType: z.enum(["ytd", "monthly"]),
  periodStart: z.date(),
  periodEnd: z.date(),
  budgetAmount: z.number().nullable(),
  actualAmount: z.number().nullable(),
  variance: z.number().nullable(),
  variancePercentage: z.number().nullable(),
  isOverBudget: z.boolean(),
  syncDate: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type Budget = z.infer<typeof budgetSchema>

export const budgetFilterSchema = z.object({
  periodType: z.enum(["all", "ytd", "monthly"]).default("all"),
  overBudget: z.boolean().optional(),
  underBudget: z.boolean().optional(),
  search: z.string().optional(),
})

export type BudgetFilter = z.infer<typeof budgetFilterSchema> 