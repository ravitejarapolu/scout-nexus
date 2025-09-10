"use client"

import { useState } from "react"
import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Printer, TrendingUp, TrendingDown } from "lucide-react"
import { useProperty } from "@/contexts/property-context"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { useBudgets } from "@/hooks/use-budgets"

interface BudgetData {
  id: string
  glAccount: {
    id: string
    glCode: string
    title: string
  }
  periodType: string
  budgetAmount: number
  actualAmount: number
  variance: number
  variancePercentage: number
  isOverBudget: boolean
}

export function ReportsTab() {
  const [periodFilter, setPeriodFilter] = useState<'monthly' | 'ytd'>('monthly')
  const { selectedProperty, properties, loading: propertiesLoading } = useProperty()
  
  // Use the same budget hook as the budget data table
  const { data: rawBudgetData = [], isLoading, error, refetch } = useBudgets(selectedProperty?.id || '')

  // Process budgets exactly like the budget data table
  const processedBudgets = React.useMemo(() => {
    if (!rawBudgetData || rawBudgetData.length === 0) return []
    
    return rawBudgetData.map(budget => {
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
  }, [rawBudgetData])

  // Filter data based on period and show only items with actual spending
  const getFilteredData = () => {
    if (!processedBudgets || processedBudgets.length === 0) return []
    
    const now = new Date()
    const currentMonth = now.toISOString().slice(0, 7) // YYYY-MM format
    const currentYear = now.getFullYear().toString()
    
    console.log('Current month filter:', currentMonth)
    console.log('Current year filter:', currentYear)
    console.log('Total budget items:', processedBudgets.length)
    console.log('Sample budget items:', processedBudgets.slice(0, 3).map(item => ({
      glCode: item.glCode,
      periodType: item.periodType,
      budgetAmount: item.budgetAmount,
      actualAmount: item.actualAmount
    })))
    
    // Filter data based on period - match the literal periodType values
    let filteredData = processedBudgets
    if (periodFilter === 'monthly') {
      // Filter for monthly records - periodType === 'monthly'
      filteredData = processedBudgets.filter((item) => {
        return item.periodType === 'monthly'
      })
      console.log('Monthly filtered data:', filteredData.length, 'items')
      if (filteredData.length > 0) {
        console.log('Sample monthly items:', filteredData.slice(0, 2).map(item => ({
          glCode: item.glCode,
          periodType: item.periodType,
          actualAmount: item.actualAmount
        })))
      }
    } else if (periodFilter === 'ytd') {
      // Filter for YTD records - periodType === 'ytd'
      filteredData = processedBudgets.filter((item) => {
        return item.periodType === 'ytd'
      })
      console.log('YTD filtered data:', filteredData.length, 'items')
      if (filteredData.length > 0) {
        console.log('Sample YTD items:', filteredData.slice(0, 2).map(item => ({
          glCode: item.glCode,
          periodType: item.periodType,
          actualAmount: item.actualAmount
        })))
      }
    }
    
    console.log('Period filter:', periodFilter, 'Filtered items:', filteredData.length)
    
    // Filter out items with zero actual spending and sort by GL Code
    const beforeNonZeroFilter = filteredData.length
    const result = filteredData
      .filter((item) => item.actualAmount !== 0)
      .sort((a, b) => (a.glCode || '').localeCompare(b.glCode || ''))
      
    console.log('Before non-zero filter:', beforeNonZeroFilter, 'items')
    console.log('Final filtered result (non-zero actual):', result.length, 'items')
    console.log('Items with zero actual spending:', beforeNonZeroFilter - result.length)
    
    return result
  }

  const tableData = getFilteredData()

  const handleDownloadReport = () => {
    const csvContent = [
      ['GL Code Budget Report - ' + selectedProperty?.name],
      ['Generated: ' + new Date().toLocaleString()],
      ['Filter: Only GL codes with actual spending (non-zero)'],
      ['Period: ' + (periodFilter === 'monthly' ? 'Current Month' : 'Year to Date')],
      [''],
      ['GL Code', 'Description', 'Period Type', 'Budget', 'Actual Spend', 'Variance', 'Variance %'].join(','),
      ...tableData.map((row: any) => [
        row.glCode || '',
        '"' + (row.glAccountTitle || '') + '"',
        row.periodType || '',
        row.budgetAmount,
        row.actualAmount,
        row.variance,
        row.variancePercentage.toFixed(2) + '%'
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `budget-report-actual-spend-${selectedProperty?.name || 'property'}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const handlePrintReport = () => {
    window.print()
  }

  if (propertiesLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Budget Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground mb-2">Loading properties...</p>
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!selectedProperty) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Budget Report</CardTitle>
        </CardHeader>
        <CardContent>
          {properties.length === 0 ? (
            <p className="text-muted-foreground">No properties available. Please add properties to your organization.</p>
          ) : (
            <p className="text-muted-foreground">Please select a property to view budget reports.</p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Data Summary Card */}
      {!isLoading && !error && processedBudgets.length > 0 && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-muted-foreground">Total Budget Records:</span>
                  <span className="ml-1 font-medium">{processedBudgets.length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">With Actual Spending:</span>
                  <span className="ml-1 font-medium">{tableData.length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Current Filter:</span>
                  <span className="ml-1 font-medium">
                    {periodFilter === 'monthly' ? 'Monthly Budget Records' : 'Year-to-Date Budget Records'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-semibold">GL Code Budget Report</CardTitle>
              <CardDescription className="mt-1">
                Property: {selectedProperty.name} {tableData.length > 0 && `• ${tableData.length} GL codes with actual spending`}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={periodFilter} onValueChange={(value: any) => setPeriodFilter(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Current Month</SelectItem>
                  <SelectItem value="ytd">Year to Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground mb-2">Loading budget data...</p>
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 font-medium">Error loading budget data</p>
              <p className="text-sm text-muted-foreground mt-1">{error instanceof Error ? error.message : 'Unknown error'}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          ) : tableData.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No actual spending found for the selected period.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Only GL codes with actual spending (non-zero) are displayed.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Property: {selectedProperty.name} | Period: {periodFilter === 'monthly' ? 'Monthly Records' : 'Year-to-Date Records'}
              </p>
              
              {/* Debug info */}
              {processedBudgets.length > 0 && (
                <div className="mt-4 p-4 bg-muted rounded-lg text-left">
                  <p className="text-sm font-medium mb-2">Debug Information:</p>
                  <p className="text-xs text-muted-foreground">Total budget records: {processedBudgets.length}</p>
                  <p className="text-xs text-muted-foreground">
                    Available periods: {[...new Set(processedBudgets.map(b => b.periodType))].slice(0, 10).join(', ')}
                    {[...new Set(processedBudgets.map(b => b.periodType))].length > 10 && '...'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Items with actual spending: {processedBudgets.filter(b => b.actualAmount !== 0).length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Current filter: {periodFilter === 'monthly' ? 'Monthly Budget Records' : 'Year-to-Date Budget Records'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Filtered records for period "{periodFilter}": {processedBudgets.filter(b => b.periodType === periodFilter).length}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>GL Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Period Type</TableHead>
                    <TableHead className="text-right">Budget</TableHead>
                    <TableHead className="text-right">Actual Spend</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead className="text-right">Variance %</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableData.map((row: any, index: number) => (
                    <TableRow key={row.id || index}>
                      <TableCell className="font-medium">
                        {row.glCode || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {row.glAccountTitle || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {row.periodType || 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(row.budgetAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(row.actualAmount)}
                      </TableCell>
                      <TableCell className={`text-right font-medium ${row.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(Math.abs(row.variance))}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-medium ${row.variancePercentage > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {row.variancePercentage.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {row.isOverBudget ? (
                          <Badge variant="destructive" className="flex items-center gap-1 justify-center">
                            <TrendingUp className="h-3 w-3" />
                            Over
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="flex items-center gap-1 justify-center">
                            <TrendingDown className="h-3 w-3" />
                            Under
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Summary Row */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total</span>
                  <div className="flex gap-8">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Budget</p>
                      <p className="text-lg font-semibold">
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(tableData.reduce((sum: number, row: any) => sum + row.budgetAmount, 0))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Actual</p>
                      <p className="text-lg font-semibold">
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(tableData.reduce((sum: number, row: any) => sum + row.actualAmount, 0))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Variance</p>
                      <p className={`text-lg font-semibold ${
                        tableData.reduce((sum: number, row: any) => sum + row.variance, 0) > 0 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        {new Intl.NumberFormat("en-US", { 
                          style: "currency", 
                          currency: "USD" 
                        }).format(Math.abs(tableData.reduce((sum: number, row: any) => sum + row.variance, 0)))}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button variant="outline" onClick={handleDownloadReport}>
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV
                </Button>
                <Button variant="outline" onClick={handlePrintReport}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}