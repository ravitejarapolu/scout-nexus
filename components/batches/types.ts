import type { PurchaseOrder } from "@/types"

export interface BatchedPO extends PurchaseOrder {
  batchedAt: Date
  savings: number
}

export type ProcessedBatch = {
  id: string
  name: string
  recipientEmail: string
  createdAt: Date
  status: "Scheduled" | "Sent" | "Viewed" | "Completed"
  pos: PurchaseOrder[]
  sentAt?: Date
  viewedAt?: Date
  scheduledAt?: Date
  totalValue: number
  totalSavings: number
  poCount: number
}

export interface DashboardStats {
  scheduled: number
  sent: number
  viewed: number
  successRate: number
} 