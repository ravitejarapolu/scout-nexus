"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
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
import { createColumns } from "./units-columns"
import { Unit } from "./units-schema"
import { useUnits, useUpdateUnit, useDeleteUnit, useSyncUnit } from "@/hooks/use-units"
import { useProperties } from "@/hooks/use-properties"

interface UnitsDataTableProps {
  propertyId: string
}

export function UnitsDataTable({ propertyId }: UnitsDataTableProps) {
  const { data: units = [], isLoading, error, refetch } = useUnits(propertyId)
  const { data: properties = [] } = useProperties()
  const updateUnitMutation = useUpdateUnit()
  const deleteUnitMutation = useDeleteUnit()
  const syncUnitMutation = useSyncUnit()

  // Get the current property's sync status
  const currentProperty = properties.find(p => p.id === propertyId)
  const syncStatus = currentProperty?.syncStatus || 'idle'

  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({
    // Show only the most important columns by default
    unitNumber: true,
    buildingNumber: true,
    buildingName: true,
    rentableSqft: true,
    marketRent: true,
    maximumOccs: true,
    vacant: true,
    floorplanName: true,
    floorplanId: true,
    availableDate: true,
    syncDate: true,

    
    // Hide all other columns by default
    available: false,
    unitId: false,
    unitDescription: false,
    buildingId: false,
    grossSqft: false,
    siteId: false,
    adr1: false,
    adr2: false,
    city: false,
    state: false,
    zip: false,
    county: false,
    country: false,
    mobility: false,
    hearing: false,
    vision: false,
    unitReserved: false,
    unitDeleted: false,
    deathOnPremise: false,
    dateOfDeath: false,
    deathNotes: false,
    parcelId: false,
    unitDesignationId: false,
    unitDesignationName: false,
    unitDesignationGroupName: false,
    notes: false,
    picUnitNumber: false,
    buildingEntranceNumber: false,
    reasonNotAvailable: false,
    unitMadeReadyDate: false,
    unitExpectedMoveinDate: false,
    onNoticeForDate: false,
    propertyNumber: false,
    fpReportUnitOccupancy: false,
    unitHoldStatus: false,
    unitHoldUntil: false,
  })
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])

  const updateUnit = (unitId: string, updatedData: Partial<Unit>) => {
    updateUnitMutation.mutate({ id: unitId, data: updatedData })
  }

  const removeUnit = (unitId: string) => {
    deleteUnitMutation.mutate(unitId)
  }

  const handleUpdateUnit = () => {
    // This is primarily for external triggers if needed, as mutations handle refetching
  }

  const columns = createColumns({
    onUpdateUnit: handleUpdateUnit,
    onUpdateUnitData: updateUnit,
    onRemoveUnit: removeUnit,
  })

  const table = useReactTable({
    data: units,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-[200px] bg-muted animate-pulse rounded" />
          <div className="h-8 w-[100px] bg-muted animate-pulse rounded" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              <div className="h-4 w-[100px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[150px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[120px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[100px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[80px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[60px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[80px] bg-muted animate-pulse rounded" />
              <div className="h-4 w-[60px] bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-center">
          <p className="text-lg font-semibold text-destructive">Error loading units</p>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      <DataTableToolbar 
        table={table} 
        propertyId={propertyId}
        syncStatus={syncStatus}
        onSyncUnits={() => {
          // Refetch units data after sync
          setTimeout(() => {
            refetch()
          }, 2000) // Wait 2 seconds for sync to start
        }}
      />
      <div className="flex-1 rounded-md border overflow-auto">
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
    </div>
  )
} 