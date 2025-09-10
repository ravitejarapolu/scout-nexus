import { ArrowRight, CheckCircle, XCircle, ArrowUpDown, MoreHorizontal, DollarSign } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import type { PurchaseOrder, LineItem, InvoiceLineItem } from "@/types"
import { useSavings } from "@/hooks/use-savings"
import { getStatusColor } from "@/utils/get-status-color"

interface GenericTableProps {
  data: PurchaseOrder[]
  mode?: "invoices" | "purchase-orders" | "packages"
  isManagerViewActive?: boolean
  onApprovePO?: (po: PurchaseOrder) => void
  onRejectPO?: (po: PurchaseOrder) => void
  sortBy?: string
  sortDirection?: "asc" | "desc"
  onSort?: (field: string) => void
}

interface PurchaseOrderTableProps {
  purchaseOrders: PurchaseOrder[]
  isManagerViewActive: boolean
  onApprovePO: (po: PurchaseOrder) => void
  onRejectPO: (po: PurchaseOrder) => void
  sortBy: string
  sortDirection: "asc" | "desc"
  onSort: (field: string) => void
}

interface LineItemsTableProps {
  lineItems: (LineItem | InvoiceLineItem)[]
  subtotal: number
  shipping: number
  tax: number
  grandTotal: number
  formatCurrency: (amount: number) => string
}

interface ComparisonTableProps {
  poLineItems: LineItem[]
  invoiceLineItems: InvoiceLineItem[]
  formatCurrency: (amount: number) => string
}

const ITEMS_PER_PAGE = 10

export function LineItemsTable({
  lineItems,
  subtotal,
  shipping,
  tax,
  grandTotal,
  formatCurrency,
}: LineItemsTableProps) {
  return (
    <div className="overflow-x-auto border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Description</TableHead>
            <TableHead className="text-center">Quantity</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Extended</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lineItems.map((item: any) => (
            <TableRow key={item.id}>
              <TableCell>{item.description}</TableCell>
              <TableCell className="text-center">{item.quantity}</TableCell>
              <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
              <TableCell className="text-right">
                {formatCurrency(item.ext || (item.quantity * item.price))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableBody>
          <TableRow>
            <TableCell colSpan={3} className="text-right font-medium">Subtotal:</TableCell>
            <TableCell className="text-right font-medium">{formatCurrency(subtotal)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={3} className="text-right font-medium">Shipping:</TableCell>
            <TableCell className="text-right font-medium">{formatCurrency(shipping)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={3} className="text-right font-medium">Tax:</TableCell>
            <TableCell className="text-right font-medium">{formatCurrency(tax)}</TableCell>
          </TableRow>
          <TableRow className="border-t">
            <TableCell colSpan={3} className="text-right font-bold">Grand Total:</TableCell>
            <TableCell className="text-right font-bold">{formatCurrency(grandTotal)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

export function ComparisonTable({
  poLineItems,
  invoiceLineItems,
  formatCurrency,
}: ComparisonTableProps) {
  return (
    <div className="overflow-x-auto border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Description</TableHead>
            <TableHead className="text-center">PO Qty</TableHead>
            <TableHead className="text-center">Inv Qty</TableHead>
            <TableHead className="text-right">PO Price</TableHead>
            <TableHead className="text-right">Inv Price</TableHead>
            <TableHead className="text-right">PO Ext.</TableHead>
            <TableHead className="text-right">Inv Ext.</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {poLineItems.map((poItem: any) => {
            const invItem = invoiceLineItems.find((i: any) => i.sku === poItem.sku)
            const poExt = poItem.quantity * poItem.price
            const invExt = invItem ? invItem.quantity ? invItem.quantity * invItem.price : 0 : 0
            const qtyDiff = invItem && invItem.quantity !== poItem.quantity
            const priceDiff = invItem && invItem.price !== poItem.price
            const extDiff = invItem && invExt !== poExt

            const qtyHigher = invItem && invItem.quantity > poItem.quantity
            const priceHigher = invItem && invItem.price > poItem.price
            const extHigher = invItem && invExt > poExt

            return (
              <TableRow key={`comp-${poItem.id}`}>
                <TableCell>{poItem.description}</TableCell>
                <TableCell className="text-center">{poItem.quantity}</TableCell>
                <TableCell className={`text-center ${qtyDiff ? (qtyHigher ? "font-bold text-green-600" : "font-bold text-orange-600") : ""
                  }`}>
                  {invItem ? invItem.quantity : "-"}
                </TableCell>
                <TableCell className="text-right">{formatCurrency(poItem.price)}</TableCell>
                <TableCell className={`text-right ${priceDiff ? (priceHigher ? "font-bold text-green-600" : "font-bold text-orange-600") : ""
                  }`}>
                  {invItem ? formatCurrency(invItem.price) : "-"}
                </TableCell>
                <TableCell className="text-right">{formatCurrency(poExt)}</TableCell>
                <TableCell className={`text-right ${extDiff ? (extHigher ? "font-bold text-green-600" : "font-bold text-orange-600") : ""
                  }`}>
                  {invItem ? formatCurrency(invExt) : "-"}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export function GenericTable({
  data,
  mode,
  isManagerViewActive = false,
  onApprovePO,
  onRejectPO,
  sortBy = "",
  sortDirection = "asc",
  onSort,
}: GenericTableProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return <ArrowUpDown className="h-4 w-4" />
    return sortDirection === 'asc' ? (
      <ArrowUpDown className="h-4 w-4 rotate-180" />
    ) : (
      <ArrowUpDown className="h-4 w-4" />
    )
  }

  const { savingsPercentage } = useSavings()

  // Reset page when data changes or sorting is applied
  useEffect(() => {
    setCurrentPage(1)
  }, [data, sortBy, sortDirection])

  // Pagination logic
  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE)
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE
  const currentData = data.slice(indexOfFirstItem, indexOfLastItem)

  const getViewLink = (item: PurchaseOrder) => {
    if (mode === "invoices") {
      // For invoices, check if it's an invoice status
      const invoiceStatuses = ["Review Invoice", "Clarification Requested"]
      const completedStatuses = ["Completed", "Pending Send"]
      const purchaseOrderStatuses = ["Waiting", "Approved", "Rejected", "Reopened", "Draft", "Pending"]
      if (invoiceStatuses.includes(item.status)) {
        return `/invoices/${item.id}`
      }
      if (completedStatuses.includes(item.status)) {
        return `/completed-packages/${item.id}`
      }
      return `/purchase-orders/${item.id}`
    }
    if (mode === "packages") {
      // For packages, always go to completed-packages
      return `/completed-packages/${item.id}`
    }
    return `/purchase-orders/${item.id}`
  }

  const getIdLabel = () => {
    if (mode === "invoices") return "Invoice ID"
    if (mode === "packages") return "Package ID"
    return "PO ID"
  }

  return (
    <div className="w-full space-y-4">
      <div className="overflow-x-auto overflow-y-visible border rounded-lg">
        <Table className="min-w-[1200px]">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[8rem] whitespace-nowrap">{getIdLabel()}</TableHead>
              <TableHead
                className="min-w-[10rem] whitespace-nowrap cursor-pointer hover:bg-muted/50"
                onClick={() => onSort?.('date')}
              >
                <div className="flex items-center gap-2">
                  Date
                  {getSortIcon('date')}
                </div>
              </TableHead>
              <TableHead className="min-w-[11rem] whitespace-nowrap">Vendor</TableHead>
              <TableHead className="min-w-[7rem] whitespace-nowrap">Amount</TableHead>
              <TableHead className="min-w-[7rem] whitespace-nowrap">Savings</TableHead>
              <TableHead className="min-w-[12rem] whitespace-nowrap">Status</TableHead>
              <TableHead className="min-w-[8rem] whitespace-nowrap">Property</TableHead>
              <TableHead className="min-w-[8rem] whitespace-nowrap">Recipient</TableHead>
              {isManagerViewActive && mode === "purchase-orders" && (
                <TableHead className="min-w-[6rem] whitespace-nowrap">Approve</TableHead>
              )}
              <TableHead className="min-w-[5rem] whitespace-nowrap text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentData.map((item) => {
              const savings = item.subtotal * (savingsPercentage / 100)
              return (
                <TableRow key={item.id} className="hover:bg-muted/50 dark:hover:bg-slate-800">
                  <TableCell className="font-medium whitespace-nowrap">
                    {item.orderNumber}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Date(item.date).toLocaleString()}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {item.vendor}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(item.totalAmount)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant="success">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(savings)}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant="outline" className={`${getStatusColor(item.status as "Approved" | "Pending" | "Rejected" | "Draft" | "Waiting" | "Review Invoice" | "Clarification Requested" | "Completed" | "Pending Send")}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {item.propertyName || 'Not Linked'}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {item.recipientEmail ? (
                      <span className="text-sm text-gray-600 dark:text-gray-300">{item.recipientEmail}</span>
                    ) : (
                      <span className="text-sm text-gray-400 dark:text-gray-500 italic">Not sent</span>
                    )}
                  </TableCell>
                  {isManagerViewActive && mode === "purchase-orders" && (
                    <TableCell className="whitespace-nowrap">
                      {item.status === 'Pending' ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onApprovePO?.(item)}
                            className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onRejectPO?.(item)}
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </TableCell>
                  )}
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={getViewLink(item)} className="flex items-center">
                        <ArrowRight className="h-4 w-4 mr-2" />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination info and controls */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, data.length)} of {data.length} {
            mode === "invoices" ? "invoices" : 
            mode === "packages" ? "packages" : 
            "purchase orders"
          }
        </div>
        {totalPages > 1 && (
          <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  if (currentPage > 1) {
                    setCurrentPage(currentPage - 1)
                  }
                }}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentPage(page)
                  }}
                  isActive={currentPage === page}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  if (currentPage < totalPages) {
                    setCurrentPage(currentPage + 1)
                  }
                }}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        )}
      </div>
    </div>
  )
}

// Backward compatibility wrapper for existing purchase order usage
export function PurchaseOrderTable({
  purchaseOrders,
  isManagerViewActive,
  onApprovePO,
  onRejectPO,
  sortBy,
  sortDirection,
  onSort,
}: PurchaseOrderTableProps) {
  return (
    <GenericTable
      data={purchaseOrders}
      mode="purchase-orders"
      isManagerViewActive={isManagerViewActive}
      onApprovePO={onApprovePO}
      onRejectPO={onRejectPO}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSort={onSort}
    />
  )
} 