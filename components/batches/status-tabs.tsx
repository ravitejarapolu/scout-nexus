"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import { IndividualPOsList } from "./individual-pos-list"
import { type PurchaseOrderWithTracking } from "./individual-po-item"
import { BatchList } from "@/components/batches/batch-list"
import type { ProcessedBatch } from "@/components/batches/types"
import { SearchAndSort } from "./search-and-sort"

interface StatusTabsProps {
  type: "individual" | "batch"
  items: PurchaseOrderWithTracking[] | ProcessedBatch[]
  searchTerm?: string
  sortBy?: string
  onSearchChange?: (value: string) => void
  onSortChange?: (value: string) => void
  stats: {
    total: number
    pending: number
    completed: number
    processing: number
    rejected: number
    onHold: number
    invoiced: number
    sentToSupplier: number
    cancelled: number
    draft: number
    uploaded: number
  }
  statusFilter: string
  onStatusFilterChange: (value: string) => void
  router: any
  formatCurrency: (amount: number) => string
  formatRelativeTime: (date: Date | string) => string
  needsReminder: (item: any) => boolean
  handleRemindPO: (poId: string) => void
  handleRemindBatch: (batchId: string) => void
  settings: any
}

export function StatusTabs({
  type,
  items,
  searchTerm,
  sortBy,
  onSearchChange,
  onSortChange,
  stats,
  statusFilter,
  onStatusFilterChange,
  router,
  formatCurrency,
  formatRelativeTime,
  needsReminder,
  handleRemindPO,
  handleRemindBatch,
  settings,
}: StatusTabsProps) {
  // NOTE: All filtering and sorting is now done in the page component before being passed here.
  // This component is now only responsible for rendering the correct list.

  const renderContent = () => {
    if (items.length === 0) {
      return (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            No {statusFilter === "all" ? "" : statusFilter}{" "}
            {type === "individual" ? "POs" : "batches"} found
          </p>
          {searchTerm && (
            <p className="text-sm text-gray-500 mt-2">
              Search term: "{searchTerm}"
            </p>
          )}
        </div>
      )
    }

    if (type === "individual") {
      return (
        <IndividualPOsList
          pos={items as PurchaseOrderWithTracking[]}
          router={router}
          formatCurrency={formatCurrency}
          formatRelativeTime={formatRelativeTime}
          needsReminder={needsReminder}
          handleRemindPO={handleRemindPO}
        />
      )
    } else {
      return (
        <BatchList
          batches={items as ProcessedBatch[]}
          router={router}
          formatCurrency={formatCurrency}
          formatRelativeTime={formatRelativeTime}
          needsReminder={needsReminder}
          handleRemindBatch={handleRemindBatch}
          settings={settings}
        />
      )
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {type === "individual" ? "Individual POs" : "Batches"} ({stats.total})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {onSearchChange && onSortChange && (
          <div className="mb-6">
            <SearchAndSort
              searchTerm={searchTerm || ""}
              onSearchChange={onSearchChange}
              sortBy={sortBy || "date-desc"}
              onSortChange={onSortChange}
              placeholder={`Search by ${
                type === "individual" ? "PO number" : "batch name"
              }...`}
            />
          </div>
        )}

        <div className="space-y-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by status:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={statusFilter === "all" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "all" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("all")}
              >
                All ({stats.total})
              </Badge>
              <Badge
                variant={statusFilter === "pending" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "pending" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("pending")}
              >
                Pending ({stats.pending})
              </Badge>
              <Badge
                variant={statusFilter === "processing" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "processing" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("processing")}
              >
                Processing ({stats.processing})
              </Badge>
              <Badge
                variant={statusFilter === "completed" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "completed" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("completed")}
              >
                Completed ({stats.completed})
              </Badge>
              <Badge
                variant={statusFilter === "on hold" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "on hold" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("on hold")}
              >
                On Hold ({stats.onHold})
              </Badge>
              <Badge
                variant={statusFilter === "invoiced" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "invoiced" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("invoiced")}
              >
                Invoiced ({stats.invoiced})
              </Badge>
              <Badge
                variant={statusFilter === "sent to supplier" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "sent to supplier" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("sent to supplier")}
              >
                Sent ({stats.sentToSupplier})
              </Badge>
              <Badge
                variant={statusFilter === "rejected" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "rejected" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("rejected")}
              >
                Rejected ({stats.rejected})
              </Badge>
              <Badge
                variant={statusFilter === "cancelled" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "cancelled" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("cancelled")}
              >
                Cancelled ({stats.cancelled})
              </Badge>
              <Badge
                variant={statusFilter === "uploaded" ? "default" : "secondary"}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-primary/80",
                  statusFilter === "uploaded" && "bg-primary text-primary-foreground"
                )}
                onClick={() => onStatusFilterChange("uploaded")}
              >
                Uploaded ({stats.uploaded})
              </Badge>
            </div>
          </div>
          
          <div className="mt-6">
            {renderContent()}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 