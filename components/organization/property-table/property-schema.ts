import { z } from "zod"

export const propertySchema = z.object({
  id: z.string(),
  propertyName: z.string(),
  locationId: z.string(),
  rpId: z.string().optional(),
  siteId: z.string().optional(),
  lastSync: z.string().optional(),
  lastSyncAt: z.string().optional(),
  isSynced: z.boolean().optional(),
  syncStatus: z.enum(['idle', 'syncing', 'completed', 'failed']).optional(),
  lastBudgetSyncAt: z.string().optional(),
  budgetSyncStatus: z.enum(['idle', 'syncing', 'completed', 'failed']).optional(),
  adr1: z.string().optional(),
  adr2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  county: z.string().optional(),
  country: z.string().optional(),
  unitCount: z.number().optional(),
})

export type Property = z.infer<typeof propertySchema> 