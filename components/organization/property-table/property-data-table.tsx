"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  VisibilityState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { DataTablePagination } from "./data-table-pagination"
import { DataTableToolbar } from "./data-table-toolbar"
import { createColumns } from "./property-columns"
import { Property } from "./property-schema"
import { useProperties, useUpdateProperty, useDeleteProperty, useSyncProperty, useSyncUnits } from "@/hooks/use-properties"
import { usePersistedTableState } from "@/hooks/use-persisted-table-state"
import { useGlobalSyncMonitor } from "@/hooks/use-sync-status-optimized"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { BudgetDataTable } from "../budgets/budget-data-table"

interface PropertyDataTableProps {
  onUpdateProperty?: () => void
}

export function PropertyDataTable({ onUpdateProperty }: PropertyDataTableProps) {
  const { data: properties = [], isLoading, error, refetch } = useProperties()
  const updatePropertyMutation = useUpdateProperty()
  const deletePropertyMutation = useDeleteProperty()
  const syncPropertyMutation = useSyncProperty()
  const syncUnitsMutation = useSyncUnits()
  
  // Memoize properties to ensure stable sorting
  const memoizedProperties = React.useMemo(() => {
    console.log('🔄 Properties updated:', properties.length, 'items')
    return properties
  }, [properties])

  // Use persisted table state
  const {
    state: persistedState,
    setPagination,
    setSorting,
    setColumnFilters,
    setColumnVisibility
  } = usePersistedTableState('properties-table-state')

  const [rowSelection, setRowSelection] = React.useState({})
  const [showBudgetModal, setShowBudgetModal] = React.useState(false)
  const [selectedPropertyId, setSelectedPropertyId] = React.useState<string | null>(null)

  // Use optimized global sync monitor (no more aggressive polling)
  const { activeSyncs, hasActiveSyncs } = useGlobalSyncMonitor()
  
  // Only refetch properties when sync completes (not during polling)
  const handleSyncComplete = React.useCallback(() => {
    console.log('🔄 Sync completed - refreshing properties data')
    refetch()
  }, [refetch])

  // No more automatic polling - sync updates come via webhooks/SSE

  const updateProperty = (propertyId: string, updatedData: Partial<Property>) => {
    updatePropertyMutation.mutate({ id: propertyId, data: updatedData })
    }

  const removeProperty = (propertyId: string) => {
    deletePropertyMutation.mutate(propertyId)
  }

  const handleUpdateProperty = () => {
    onUpdateProperty?.()
  }

  const handleRefreshProperties = () => {
    // Always allow refresh, but use lightweight sync status polling
    refetch()
  }

  const handleOpenBudgetModal = (propertyId: string) => {
    setSelectedPropertyId(propertyId)
    setShowBudgetModal(true)
  }

  const handleStartSyncPolling = () => {
    // No longer needed - sync status is handled automatically
    console.log('🔄 Sync status monitoring is now automatic via webhooks')
  }

  const handleStopSyncPolling = () => {
    // No longer needed - sync status is handled automatically
    console.log('🔄 Sync status monitoring is automatic - no need to stop')
  }

  const columns = createColumns(handleUpdateProperty, updateProperty, removeProperty, handleRefreshProperties, handleStartSyncPolling, handleStopSyncPolling, handleOpenBudgetModal)

  const table = useReactTable({
    data: memoizedProperties,
    columns,
    state: {
      columnVisibility: persistedState.columnVisibility,
      rowSelection,
      columnFilters: persistedState.columnFilters,
      sorting: persistedState.sorting,
      pagination: persistedState.pagination,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: (updater) => {
      const newFilters = typeof updater === 'function' ? updater(persistedState.columnFilters) : updater
      setColumnFilters(newFilters)
    },
    onColumnVisibilityChange: (updater) => {
      const newVisibility = typeof updater === 'function' ? updater(persistedState.columnVisibility) : updater
      setColumnVisibility(newVisibility)
    },
    onSortingChange: (updater) => {
      const newSorting = typeof updater === 'function' ? updater(persistedState.sorting) : updater
      setSorting(newSorting)
    },
    onPaginationChange: (updater) => {
      const newPagination = typeof updater === 'function' ? updater(persistedState.pagination) : updater
      setPagination(newPagination)
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-8 w-[100px]" />
        </div>
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><Skeleton className="h-4 w-[100px]" /></TableHead>
                <TableHead><Skeleton className="h-4 w-[60px]" /></TableHead>
                <TableHead><Skeleton className="h-4 w-[60px]" /></TableHead>
                <TableHead><Skeleton className="h-4 w-[100px]" /></TableHead>
                <TableHead><Skeleton className="h-4 w-[80px]" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[40px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[20px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-[100px]" />
          <Skeleton className="h-8 w-[200px]" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error loading properties
              </h3>
              <div className="mt-2 text-sm text-red-700">
                {error instanceof Error ? error.message : 'An error occurred while loading properties'}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <DataTableToolbar table={table} />
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
      
      {/* Budget Modal */}
      {selectedPropertyId && (
        <Dialog open={showBudgetModal} onOpenChange={setShowBudgetModal}>
          <DialogContent className="w-[90vw] h-[90vh] max-w-none max-h-none p-0 flex flex-col">
            <DialogHeader className="p-6 pb-4 flex-shrink-0">
              <DialogTitle>Budgets for Property</DialogTitle>
              <DialogDescription>
                View budget and actual spend data with progress indicators.
              </DialogDescription>
            </DialogHeader>
            <div className="flex-1 px-6 pb-6 min-h-0">
              <BudgetDataTable propertyId={selectedPropertyId} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
} 