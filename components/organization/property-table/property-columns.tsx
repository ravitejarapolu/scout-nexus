"use client"

import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { syncStatuses, propertyTypes, locations } from "./property-data"
import { Property } from "./property-schema"
import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTableRowActions } from "./data-table-row-actions"
import { CheckCircle, AlertCircle, RefreshCw, Calculator } from "lucide-react"

export const createColumns = (
  onUpdateProperty?: () => void,
  onUpdatePropertyData?: (propertyId: string, updatedData: any) => void,
  onRemoveProperty?: (propertyId: string) => void,
  onRefreshProperties?: () => void,
  onStartSyncPolling?: () => void,
  onStopSyncPolling?: () => void,
  onOpenBudgetModal?: (propertyId: string) => void
): ColumnDef<Property>[] => [
  {
    accessorKey: "propertyName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Property Name" />
    ),
    enableSorting: true,
    cell: ({ row }) => {
      return (
        <div className="flex space-x-2">
          <div className="max-w-[200px] overflow-x-auto scrollbar-hide">
            <span className="font-medium whitespace-nowrap">
            {row.getValue("propertyName")}
            </span>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "unitCount",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Units" />
    ),
    cell: ({ row }) => {
      const unitCount = row.getValue("unitCount") as number
      return (
        <div className="flex items-center">
          <span className="font-medium">
            {unitCount || 0}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "locationId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Location ID" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <span className="font-mono text-sm">
            {row.getValue("locationId")}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "rpId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="RealPage ID" />
    ),
    cell: ({ row }) => {
      const rpId = row.getValue("rpId") as string
      return (
        <div className="flex items-center">
          <span className="font-mono text-sm">
            {rpId || '-'}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "siteId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Site ID" />
    ),
    cell: ({ row }) => {
      const siteId = row.getValue("siteId") as string
      return (
        <div className="flex items-center">
          <span className="font-mono text-sm">
            {siteId || '-'}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "lastSync",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Units Last Sync" />
    ),
    cell: ({ row }) => {
      const lastSync = row.getValue("lastSync") as string
      const formatDate = (dateString?: string) => {
        if (!dateString) return "Never"
        try {
          return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a")
        } catch {
          return "Invalid date"
        }
      }

      return (
        <div className="flex items-center">
          <span className="text-sm text-muted-foreground">
            {formatDate(lastSync)}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "lastBudgetSyncAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Budget Last Sync" />
    ),
    cell: ({ row }) => {
      const lastBudgetSyncAt = row.getValue("lastBudgetSyncAt") as string
      const formatDate = (dateString?: string) => {
        if (!dateString) return "Never"
        try {
          return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a")
        } catch {
          return "Invalid date"
        }
      }

      return (
        <div className="flex items-center">
          <span className="text-sm text-muted-foreground">
            {formatDate(lastBudgetSyncAt)}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "budgetSyncStatus",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Budget Sync" />
    ),
    cell: ({ row }) => {
      const budgetSyncStatus = row.getValue("budgetSyncStatus") as string
      const lastBudgetSyncAt = row.getValue("lastBudgetSyncAt") as string
      const [isBudgetSyncing, setIsBudgetSyncing] = useState(false)

      const handleBudgetSync = async () => {
        try {
          setIsBudgetSyncing(true)
          
          // Call the real Inngest-powered sync budget API
          const property = row.original as any
          console.log('🔄 Starting budget sync for property:', property.id, property.propertyName)
          
          const response = await fetch(`/api/organization/properties/${property.id}/sync-budget`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            }
          })

          console.log('📡 Budget sync API response status:', response.status)

          if (!response.ok) {
            const errorData = await response.json()
            console.error('❌ Budget sync API error:', errorData)
            throw new Error(errorData.error || 'Failed to start budget sync')
          }

          const result = await response.json()
          console.log('✅ Budget sync API success:', result)

          // Show success toast for sync initiation
          toast.success("Budget sync started", {
            description: `Budget sync process has been initiated for ${property.propertyName}. This may take a few minutes to complete.`,
            action: {
              label: "View Progress",
              onClick: () => console.log("View budget sync progress for property:", property.id),
            },
          })

          // Refresh the table data and start polling
          onUpdateProperty?.()
          onStartSyncPolling?.()
        } catch (error: any) {
          console.error('❌ Budget sync error:', error)

          // Show error toast with specific messages
          toast.error("Budget sync failed", {
            description: error.message.includes("GL codes") 
              ? "Please sync GL codes first before syncing budget data."
              : error.message.includes("Only organization administrators") 
              ? "Only organization administrators can sync budget data."
              : "There was an error starting the budget sync process. Please try again.",
            action: {
              label: "Retry",
              onClick: () => handleBudgetSync(),
            },
          })
        } finally {
          setIsBudgetSyncing(false)
        }
      }

      // Determine if sync is in progress (either local state or server status)
      const isSyncing = isBudgetSyncing || budgetSyncStatus === 'syncing'

      return (
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBudgetSync}
            disabled={isSyncing}
            className="h-8 px-2"
          >
            <RefreshCw className={`h-3 w-3 mr-1 text-blue-500 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync Budget'}
          </Button>
        </div>
      )
    },
  },
  {
    accessorKey: "viewBudgets",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="View Budgets" />
    ),
    cell: ({ row }) => {
      const property = row.original as any
      const budgetSyncStatus = property.budgetSyncStatus as string
      const hasBudgetData = property.lastBudgetSyncAt && budgetSyncStatus === 'completed'
      const isSyncing = budgetSyncStatus === 'syncing'
      const hasFailed = budgetSyncStatus === 'failed'
      
      return (
        <div className="flex items-center">
          {isSyncing ? (
            <div className="flex items-center text-muted-foreground text-sm">
              <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
              Syncing...
            </div>
          ) : hasFailed ? (
            <div className="flex items-center">
              <Badge variant="destructive" className="text-xs">
                Sync Failed
              </Badge>
            </div>
          ) : hasBudgetData ? (
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2"
              onClick={() => {
                onOpenBudgetModal?.(property.id)
              }}
            >
              <Calculator className="h-3 w-3 mr-1 text-purple-500" />
              View Budgets
            </Button>
          ) : (
            <div className="text-muted-foreground text-sm">
              No budget data
            </div>
          )}
        </div>
      )
    },
  },

  {
    id: "actions",
    accessorKey: "Actions",
    cell: ({ row }) => (
      <DataTableRowActions 
        row={row} 
        onUpdateProperty={onUpdateProperty}
        onUpdatePropertyData={onUpdatePropertyData}
        onRemoveProperty={onRemoveProperty}
        onRefreshProperties={onRefreshProperties}
        onStartSyncPolling={onStartSyncPolling}
        onStopSyncPolling={onStopSyncPolling}
      />
    ),
  },
] 