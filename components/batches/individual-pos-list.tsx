"use client"

import { useState } from "react"
import { FileText, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IndividualPOItem, type PurchaseOrderWithTracking } from "./individual-po-item"

interface IndividualPOsListProps {
  pos: PurchaseOrderWithTracking[]
  router: any
  formatCurrency: (amount: number) => string
  formatRelativeTime: (date: Date | string) => string
  needsReminder: (po: any) => boolean
  handleRemindPO: (poId: string) => void
}

export function IndividualPOsList({ 
  pos, 
  router, 
  formatCurrency, 
  formatRelativeTime, 
  needsReminder, 
  handleRemindPO 
}: IndividualPOsListProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  
  if (pos.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">No individual POs found</p>
      </div>
    )
  }

  // Calculate pagination
  const totalPages = Math.ceil(pos.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentPOs = pos.slice(startIndex, endIndex)

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1))
  }

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages))
  }

  return (
    <div className="space-y-4">
      {/* PO Items */}
      <div className="space-y-3">
        {currentPOs.map((po) => (
          <IndividualPOItem
            key={po.id}
            po={po}
            router={router}
            formatCurrency={formatCurrency}
            formatRelativeTime={formatRelativeTime}
            needsReminder={needsReminder}
            handleRemindPO={handleRemindPO}
          />
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span>
              Showing {startIndex + 1}-{Math.min(endIndex, pos.length)} of {pos.length} POs
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className="flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="w-8 h-8 p-0"
                >
                  {page}
                </Button>
              ))}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
} 