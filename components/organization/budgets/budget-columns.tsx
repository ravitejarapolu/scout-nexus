"use client"

import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Budget } from "./budget-schema"
import { DataTableColumnHeader } from "../property-table/data-table-column-header"
import { DataTableRowActions } from "../property-table/data-table-row-actions"
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle } from "lucide-react"

export const createColumns = (
  onUpdateBudget?: () => void,
  onUpdateBudgetData?: (budgetId: string, updatedData: any) => void,
  onRemoveBudget?: (budgetId: string) => void,
  onRefreshBudgets?: () => void,
): ColumnDef<Budget>[] => [
  {
    accessorKey: "glCode",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="GL Code" />
    ),
    cell: ({ row }) => {
      const glCode = row.getValue("glCode") as string
      return (
        <div className="font-mono text-sm">
          {glCode}
        </div>
      )
    },
  },
  {
    accessorKey: "glAccountTitle",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Account Title" />
    ),
    cell: ({ row }) => {
      const title = row.getValue("glAccountTitle") as string
      return (
        <div className="max-w-[300px] truncate" title={title}>
          {title}
        </div>
      )
    },
  },
  {
    accessorKey: "periodType",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Period" />
    ),
    cell: ({ row }) => {
      const periodType = row.getValue("periodType") as string
      return (
        <Badge variant={periodType === "ytd" ? "default" : "secondary"}>
          {periodType.toUpperCase()}
        </Badge>
      )
    },
  },
  {
    accessorKey: "budgetAmount",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Budget" />
    ),
    cell: ({ row }) => {
      const budgetAmount = row.getValue("budgetAmount") as number | null
      return (
        <div className="text-right font-medium">
          {budgetAmount !== null 
            ? new Intl.NumberFormat("en-US", { 
                style: "currency", 
                currency: "USD" 
              }).format(budgetAmount)
            : "N/A"
          }
        </div>
      )
    },
  },
  {
    accessorKey: "actualAmount",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Actual" />
    ),
    cell: ({ row }) => {
      const actualAmount = row.getValue("actualAmount") as number | null
      return (
        <div className="text-right font-medium">
          {actualAmount !== null 
            ? new Intl.NumberFormat("en-US", { 
                style: "currency", 
                currency: "USD" 
              }).format(actualAmount)
            : "N/A"
          }
        </div>
      )
    },
  },
  {
    accessorKey: "variance",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Variance" />
    ),
    cell: ({ row }) => {
      const variance = row.getValue("variance") as number | null
      const isOverBudget = row.getValue("isOverBudget") as boolean
      
      if (variance === null) return <div className="text-muted-foreground">N/A</div>
      
      return (
        <div className={`text-right font-medium flex items-center justify-end gap-1 ${
          isOverBudget ? "text-red-600" : "text-green-600"
        }`}>
          {isOverBudget ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {new Intl.NumberFormat("en-US", { 
            style: "currency", 
            currency: "USD" 
          }).format(Math.abs(variance))}
        </div>
      )
    },
  },
  {
    accessorKey: "variancePercentage",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Progress" />
    ),
    cell: ({ row }) => {
      const budgetAmount = row.getValue("budgetAmount") as number | null
      const actualAmount = row.getValue("actualAmount") as number | null
      const variancePercentage = row.getValue("variancePercentage") as number | null
      const isOverBudget = row.getValue("isOverBudget") as boolean
      
      if (budgetAmount === null || actualAmount === null) {
        return <div className="text-muted-foreground">N/A</div>
      }
      
      const percentage = Math.min(Math.abs(actualAmount / budgetAmount) * 100, 200)
      
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {variancePercentage !== null ? `${variancePercentage.toFixed(1)}%` : "N/A"}
            </span>
            <span className="font-medium">
              {percentage.toFixed(1)}%
            </span>
          </div>
          <Progress 
            value={percentage} 
            className="h-2"
            style={{
              '--progress-background': isOverBudget ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
            } as React.CSSProperties}
          />
        </div>
      )
    },
  },
  {
    accessorKey: "isOverBudget",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const isOverBudget = row.getValue("isOverBudget") as boolean
      const budgetAmount = row.getValue("budgetAmount") as number | null
      const actualAmount = row.getValue("actualAmount") as number | null
      
      if (budgetAmount === null || actualAmount === null) {
        return (
          <div className="flex items-center gap-2">
            <Minus className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">No Data</span>
          </div>
        )
      }
      
      if (isOverBudget) {
        return (
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <span className="text-red-600 font-medium">Over Budget</span>
          </div>
        )
      } else {
        return (
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-green-600 font-medium">Under Budget</span>
          </div>
        )
      }
    },
  },
  {
    accessorKey: "periodStart",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Period Start" />
    ),
    cell: ({ row }) => {
      const periodStart = row.getValue("periodStart") as Date
      return (
        <div className="text-sm">
          {format(periodStart, "MMM d, yyyy")}
        </div>
      )
    },
  },
  {
    accessorKey: "periodEnd",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Period End" />
    ),
    cell: ({ row }) => {
      const periodEnd = row.getValue("periodEnd") as Date
      return (
        <div className="text-sm">
          {format(periodEnd, "MMM d, yyyy")}
        </div>
      )
    },
  },
  {
    accessorKey: "syncDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Last Sync" />
    ),
    cell: ({ row }) => {
      const syncDate = row.getValue("syncDate") as Date
      return (
        <div className="text-sm text-muted-foreground">
          {format(syncDate, "MMM d, yyyy")}
        </div>
      )
    },
  }
] 