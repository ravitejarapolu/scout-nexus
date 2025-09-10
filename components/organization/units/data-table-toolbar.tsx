"use client"

import { Cross2Icon } from "@radix-ui/react-icons"
import { Table } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTableViewOptions } from "./data-table-view-options"
import { DataTableFacetedFilter } from "./data-table-faceted-filter"
import { buildingOptions, floorplanOptions, unitStatusOptions } from "./units-data"
import { Search, Building2, Users, Badge, RefreshCw } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  propertyId?: string
  onSyncUnits?: () => void
  syncStatus?: 'idle' | 'syncing' | 'completed' | 'failed'
}

export function DataTableToolbar<TData>({
  table,
  propertyId,
  onSyncUnits,
  syncStatus = 'idle',
}: DataTableToolbarProps<TData>) {
  const [isSyncing, setIsSyncing] = useState(false)

  const handleSyncUnits = async () => {
    if (!propertyId) return

    try {
      setIsSyncing(true)
      
      // Call the sync units API
      const response = await fetch(`/api/organization/properties/${propertyId}/sync-units`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to start units sync')
      }

      const result = await response.json()

      // Show success toast for sync initiation
      toast.success("Units sync started", {
        description: `Sync process has been initiated. This may take a few minutes to complete.`,
        action: {
          label: "View Progress",
          onClick: () => console.log("View sync progress for event:", result.data.eventId),
        },
      })

      // Call the callback to refresh units
      onSyncUnits?.()
    } catch (error: any) {
      console.error('Units sync error:', error)

      // Show error toast
      toast.error("Units sync failed", {
        description: error.message.includes("No active integrations") 
          ? "RealPage integration not activated for this property. Please contact RealPage support to activate the integration."
          : "There was an error starting the units sync process. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleSyncUnits(),
        },
      })
    } finally {
      setIsSyncing(false)
    }
  }
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter units..."
            value={(table.getColumn("unitNumber")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("unitNumber")?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] pl-8 lg:w-[250px]"
          />
        </div>
        
        {/* Sync Units Button */}
        {propertyId && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncUnits}
            disabled={isSyncing || syncStatus === 'syncing'}
            className={`h-8 px-3 ${
              syncStatus === 'failed' 
                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' 
                : ''
            }`}
          >
            <RefreshCw className={`h-3 w-3 mr-1 ${
              isSyncing || syncStatus === 'syncing'
                ? 'animate-spin text-blue-500' 
                : syncStatus === 'failed'
                ? 'text-red-500'
                : 'text-blue-500'
            }`} />
            {isSyncing || syncStatus === 'syncing' 
              ? 'Syncing...' 
              : syncStatus === 'failed'
              ? 'Sync Failed'
              : 'Sync Units'
            }
          </Button>
        )}
        {table.getColumn("buildingName") && (
          <DataTableFacetedFilter
            column={table.getColumn("buildingName")}
            title="Building"
            options={buildingOptions}
          />
        )}
        {table.getColumn("floorplanName") && (
          <DataTableFacetedFilter
            column={table.getColumn("floorplanName")}
            title="Floorplan"
            options={floorplanOptions}
          />
        )}
        {table.getColumn("available") && (
          <DataTableFacetedFilter
            column={table.getColumn("available")}
            title="Status"
            options={unitStatusOptions}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  )
} 