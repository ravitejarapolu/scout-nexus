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
import { createColumns } from "./budget-columns"
import { Budget } from "./budget-schema"
import { useBudgets } from "@/hooks/use-budgets"

interface BudgetDataTableProps {
  propertyId: string
}

export function BudgetDataTable({ propertyId }: BudgetDataTableProps) {
  const { data: budgets = [], isLoading, error, refetch } = useBudgets(propertyId)

  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({
    // Show important columns by default
    glCode: true,
    glAccountTitle: true,
    periodType: true,
    budgetAmount: true,
    actualAmount: true,
    variance: true,
    variancePercentage: true,
    isOverBudget: true,
    periodStart: false,
    periodEnd: false,
    syncDate: false,
    actions: true,
  })

  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "glCode", desc: false }
  ])

  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")

  const updateBudget = (budgetId: string, updatedData: Partial<Budget>) => {
    // TODO: Implement budget update mutation
    console.log("Update budget:", budgetId, updatedData)
  }

  const removeBudget = (budgetId: string) => {
    // TODO: Implement budget delete mutation
    console.log("Remove budget:", budgetId)
  }

  const handleUpdateBudget = () => {
    refetch()
  }

  const handleRefreshBudgets = () => {
    refetch()
  }

  // Process budgets to add calculated fields
  const processedBudgets = React.useMemo(() => {
    return budgets.map(budget => {
      const budgetAmount = budget.budgetAmount || 0
      const actualAmount = budget.actualAmount || 0
      const variance = actualAmount - budgetAmount
      const variancePercentage = budgetAmount > 0 ? (variance / budgetAmount) * 100 : 0
      const isOverBudget = variance > 0

      return {
        ...budget,
        variance,
        variancePercentage,
        isOverBudget,
      }
    })
  }, [budgets])

  const columns = React.useMemo(
    () => createColumns(
      handleUpdateBudget,
      updateBudget,
      removeBudget,
      handleRefreshBudgets
    ),
    [handleUpdateBudget, updateBudget, removeBudget, handleRefreshBudgets]
  )

  const table = useReactTable({
    data: processedBudgets,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        </div>
        <div className="border rounded-lg">
          <div className="h-96 flex items-center justify-center">
            <div className="text-muted-foreground">Loading budgets...</div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="border rounded-lg p-4">
          <div className="text-center text-muted-foreground">
            Error loading budgets: {error.message}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <DataTableToolbar 
        table={table}
      />
      <div className="border rounded-lg">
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
                  No budgets found.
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