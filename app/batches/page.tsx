"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { RefreshCw } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { useSettings } from "@/contexts/settings-context"
import {
  DashboardStats,
  StatusTabs,
  type PurchaseOrderWithTracking,
} from "@/components/batches"

export default function POTrackingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { settings } = useSettings()

  const typeParam = searchParams.get("type") || "individual"
  const statusParam = searchParams.get("status") || "all"

  const [allIndividualPOs, setAllIndividualPOs] = useState<
    PurchaseOrderWithTracking[]
  >([])
  const [searchTerm, setSearchTerm] = useState("")
  const [individualSortBy, setIndividualSortBy] = useState<string>("date-desc")
  const [isLoading, setIsLoading] = useState(true)

  const [individualStatusFilter, setIndividualStatusFilter] = useState<string>(
    statusParam || "all",
  )

  useEffect(() => {
    const newUrl = `/batches?type=individual&status=${individualStatusFilter}`
    if (
      typeParam !== "individual" ||
      statusParam.toLowerCase() !== individualStatusFilter.toLowerCase()
    ) {
      router.push(newUrl, { scroll: false })
    }
  }, [
    individualStatusFilter,
    router,
    typeParam,
    statusParam,
  ])

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true)
      try {
        const [indSortBy, indSortOrder] = individualSortBy.split("-")

        // Fetch Individual POs - get all statuses except Finalized (shown in invoices page)
        // Use the actual database enum values
        const individualStatuses = "Pending,Completed,On_hold,Processing_invoice,Sent_to_supplier,Pending_workflow_approval,Rejected_by_workflow_approver,Cancelled,Draft,Uploaded"
        const indResponse = await fetch(
          `/api/purchase-orders?statuses=${individualStatuses}&sortBy=${indSortBy}&sortDirection=${indSortOrder}&isBatched=false`,
        )
        if (!indResponse.ok)
          throw new Error("Failed to fetch individual POs")
        const indData = await indResponse.json()
        const mappedPOs = indData.purchaseOrders.map((po: any) => ({
          ...po,
          trackingStatus: getTrackingStatus(po),
          status: po.orderStatus,
        }))
        
        function getTrackingStatus(po: any) {
          // Map database enum values to display names
          switch (po.orderStatus) {
            case "Pending":
              return "Pending"
            case "Completed":
              return "Completed"
            case "On_hold":
              return "On Hold"
            case "Processing_invoice":
              return "Invoiced"
            case "Sent_to_supplier":
              return "Sent to Supplier"
            case "Pending_workflow_approval":
              return "Processing"
            case "Rejected_by_workflow_approver":
              return "Rejected"
            case "Cancelled":
              return "Cancelled"
            case "Draft":
              return "Draft"
            case "Uploaded":
              return "Uploaded"
            case "Finalized":
              return "Finalized"
            default:
              return po.orderStatus || "Draft"
          }
        }

        // Client-side sort to ensure proper date ordering
        const [indSortKey, indSortDir] = individualSortBy.split("-")
        if (indSortKey === "date") {
          mappedPOs.sort((a: any, b: any) => {
            // Use the most recent action date for sorting
            const getLatestDate = (po: any) => {
              const dates = [
                po.sentAt && new Date(po.sentAt).getTime(),
                po.viewedAt && new Date(po.viewedAt).getTime(),
                po.scheduledAt && new Date(po.scheduledAt).getTime(),
                po.updatedAt && new Date(po.updatedAt).getTime(),
                po.createdAt && new Date(po.createdAt).getTime(),
              ].filter(Boolean)
              return Math.max(...dates)
            }

            const dateA = getLatestDate(a)
            const dateB = getLatestDate(b)
            
            return indSortDir === "desc" ? dateB - dateA : dateA - dateB
          })
        }

        setAllIndividualPOs(mappedPOs)
      } catch (error) {
        console.error("Error loading data:", error)
        toast.error("Failed to load PO tracking data")
      } finally {
        setIsLoading(false)
      }
    }
    fetchAllData()
  }, [individualSortBy])

  const individualPOs = useMemo(() => {
    return allIndividualPOs.filter(po => {
      if (individualStatusFilter === "all") return true
      return (
        po.trackingStatus?.toLowerCase() === individualStatusFilter.toLowerCase()
      )
    })
  }, [allIndividualPOs, individualStatusFilter])


  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount / 100)
  }

  const formatRelativeTime = (date: Date | string) => {
    const targetDate = typeof date === "string" ? new Date(date) : date

    if (isNaN(targetDate.getTime())) {
      return "Unknown"
    }

    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - targetDate.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) {
      return "Just now"
    }

    return formatDistanceToNow(targetDate, { addSuffix: true })
  }

  const needsReminder = (item: PurchaseOrderWithTracking) => {
    if ("viewedAt" in item && item.viewedAt) {
      const now = new Date()
      const viewedDate =
        typeof item.viewedAt === "string" ? new Date(item.viewedAt) : item.viewedAt

      if (isNaN(viewedDate.getTime())) return false

      const diffInDays = Math.floor(
        (now.getTime() - viewedDate.getTime()) / (1000 * 60 * 60 * 24),
      )
      const thresholdDays = settings.pmsDaysThreshold || 30
      return diffInDays > thresholdDays
    }
    return false
  }

  const handleRemindBatch = (batchId: string) => {
    console.log("Sending reminder for batch:", batchId)
    toast.success("Batch reminder sent successfully!")
  }

  const handleRemindPO = (poId: string) => {
    console.log("Sending reminder for PO:", poId)
    toast.success("PO reminder sent successfully!")
  }

  const handleRefresh = () => {
    toast.success("PO tracking data refreshed!")
  }

  const individualStats = useMemo(
    () => ({
      total: individualPOs.length,
      pending: individualPOs.filter(po => po.trackingStatus === "Pending").length,
      completed: individualPOs.filter(po => po.trackingStatus === "Completed").length,
      processing: individualPOs.filter(po => po.trackingStatus === "Processing").length,
      rejected: individualPOs.filter(po => po.trackingStatus === "Rejected").length,
      onHold: individualPOs.filter(po => po.trackingStatus === "On Hold").length,
      invoiced: individualPOs.filter(po => po.trackingStatus === "Invoiced").length,
      sentToSupplier: individualPOs.filter(po => po.trackingStatus === "Sent to Supplier").length,
      cancelled: individualPOs.filter(po => po.trackingStatus === "Cancelled").length,
      draft: individualPOs.filter(po => po.trackingStatus === "Draft").length,
      uploaded: individualPOs.filter(po => po.trackingStatus === "Uploaded").length,
      totalValue: individualPOs.reduce(
        (sum, po) => sum + po.totalAmount,
        0,
      ),
      totalSavings: individualPOs.reduce(
        (sum, po) => sum + (po.savings || 0),
        0,
      ),
      needAttention: individualPOs.filter(po => needsReminder(po)).length,
    }),
    [individualPOs, settings.pmsDaysThreshold],
  )


  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading PO tracking data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto px-4 sm:px-6 py-4 sm:py-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
              PO Tracking
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">
              Monitor groups of purchase orders/Batches and their statuses
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline" className="w-fit self-start sm:self-auto">
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
            <span className="sm:hidden">Sync</span>
          </Button>
        </div>

        <DashboardStats
          type="individual"
          stats={{
            total: individualStats.total,
            pending: individualStats.pending,
            completed: individualStats.completed,
            processing: individualStats.processing,
            rejected: individualStats.rejected,
            onHold: individualStats.onHold,
            invoiced: individualStats.invoiced,
            sentToSupplier: individualStats.sentToSupplier,
            cancelled: individualStats.cancelled,
            draft: individualStats.draft,
            uploaded: individualStats.uploaded,
            needAttention: individualStats.needAttention,
            totalValue: individualStats.totalValue,
          }}
          formatCurrency={formatCurrency}
        />

        <StatusTabs
          type="individual"
          items={individualPOs}
          searchTerm={searchTerm}
          sortBy={individualSortBy}
          onSearchChange={setSearchTerm}
          onSortChange={setIndividualSortBy}
          stats={{
            total: allIndividualPOs.length,
            pending: allIndividualPOs.filter(po => po.trackingStatus === "Pending").length,
            completed: allIndividualPOs.filter(po => po.trackingStatus === "Completed").length,
            processing: allIndividualPOs.filter(po => po.trackingStatus === "Processing").length,
            rejected: allIndividualPOs.filter(po => po.trackingStatus === "Rejected").length,
            onHold: allIndividualPOs.filter(po => po.trackingStatus === "On Hold").length,
            invoiced: allIndividualPOs.filter(po => po.trackingStatus === "Invoiced").length,
            sentToSupplier: allIndividualPOs.filter(po => po.trackingStatus === "Sent to Supplier").length,
            cancelled: allIndividualPOs.filter(po => po.trackingStatus === "Cancelled").length,
            draft: allIndividualPOs.filter(po => po.trackingStatus === "Draft").length,
            uploaded: allIndividualPOs.filter(po => po.trackingStatus === "Uploaded").length,
          }}
          statusFilter={individualStatusFilter}
          onStatusFilterChange={setIndividualStatusFilter}
          router={router}
          formatCurrency={formatCurrency}
          formatRelativeTime={formatRelativeTime}
          needsReminder={needsReminder}
          handleRemindPO={handleRemindPO}
          handleRemindBatch={handleRemindBatch}
          settings={settings}
        />
      </motion.div>
    </div>
  )
} 