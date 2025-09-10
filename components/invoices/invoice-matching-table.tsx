"use client"

import React, { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Check, Download } from "lucide-react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { useRouter } from "next/navigation"
import { ManualLinkModal } from "./manual-link-modal"
import { AIMatchTableLoading } from "./ai-match-loading"

interface Invoice {
  id: string
  poNumber: string
  vendor: string
  date: string
  amount: number
  savings: number
  matchStatus: "Auto Matched" | "Needs Review" | "Manual Match"
  confidence: number
  alias?: string
}

interface InvoiceMatchingTableProps {
  data: Invoice[]
  currentPage: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  isAIMatching?: boolean
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

const getMatchStatusColor = (status: string) => {
  switch (status) {
    case "Auto Matched":
      return "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700"
    case "Needs Review":
      return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"
    case "Manual Match":
      return "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700"
    default:
      return "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400 dark:border-gray-700"
  }
}



export function InvoiceMatchingTable({ 
  data, 
  currentPage, 
  pageSize, 
  totalItems, 
  onPageChange,
  isAIMatching = false
}: InvoiceMatchingTableProps) {
  const router = useRouter()
  const totalPages = Math.ceil(totalItems / pageSize)
  const [isManualLinkModalOpen, setIsManualLinkModalOpen] = useState(false)
  const [selectedInvoiceForLinking, setSelectedInvoiceForLinking] = useState<Invoice | null>(null)

  const openModal = (type: string) => {
    if (type === "manual-link") {
      setIsManualLinkModalOpen(true)
    }
  }

  const handleViewDetails = (invoice: Invoice) => {
    if (invoice.matchStatus === "Auto Matched") {
      router.push(`/invoices/${invoice.poNumber}?matched=true`)
    } else {
      setSelectedInvoiceForLinking(invoice)
      openModal("manual-link")
    }
  }

  const renderPaginationItems = () => {
    const items = []
    const maxVisiblePages = 5
    const halfVisible = Math.floor(maxVisiblePages / 2)

    let startPage = Math.max(1, currentPage - halfVisible)
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    // Always show first page
    if (startPage > 1) {
      items.push(
        <PaginationItem key="1">
          <PaginationLink onClick={() => onPageChange(1)}>1</PaginationLink>
        </PaginationItem>
      )
      if (startPage > 2) {
        items.push(
          <PaginationItem key="start-ellipsis">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }
    }

    // Show numbered pages
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink
            isActive={currentPage === i}
            onClick={() => onPageChange(i)}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      )
    }

    // Always show last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(
          <PaginationItem key="end-ellipsis">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink onClick={() => onPageChange(totalPages)}>
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      )
    }

    return items
  }

  // Show loading state when AI matching is in progress
  if (isAIMatching) {
    return <AIMatchTableLoading />
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              <TableHead>Invoice Details</TableHead>
              <TableHead>Amount & Savings</TableHead>
              <TableHead>Match Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  {invoice.matchStatus === "Auto Matched" && (
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                      <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-bold text-gray-900 dark:text-gray-100">
                      {invoice.poNumber}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {invoice.vendor}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      {formatDate(invoice.date)}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(invoice.amount)}
                    </div>
                    <div className="text-sm text-green-600 dark:text-green-400">
                      +{formatCurrency(invoice.savings)} saved
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <Badge 
                      variant="outline" 
                      className={getMatchStatusColor(invoice.matchStatus)}
                    >
                      {invoice.matchStatus}
                    </Badge>
                    {invoice.alias && (
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        {invoice.alias}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(invoice)}
                      className={invoice.matchStatus !== "Auto Matched" ? "bg-primary text-white" : ""}
                    >
                      {invoice.matchStatus === "Auto Matched" ? "View Details" : "Link Invoice"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, totalItems)} of {totalItems} results
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                  aria-disabled={currentPage === 1}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              {renderPaginationItems()}
              <PaginationItem>
                <PaginationNext
                  onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                  aria-disabled={currentPage === totalPages}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
      
      <ManualLinkModal
        open={isManualLinkModalOpen}
        onClose={() => {
          setIsManualLinkModalOpen(false)
          setSelectedInvoiceForLinking(null)
        }}
        currentInvoice={selectedInvoiceForLinking ? {
          poNumber: selectedInvoiceForLinking.poNumber,
          vendor: selectedInvoiceForLinking.vendor,
          amount: selectedInvoiceForLinking.amount
        } : undefined}
      />
    </div>
  )
} 