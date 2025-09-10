"use client"

import {
  FileText,
  Calendar,
  Building,
  Package,
  ArrowRight,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useSavings } from "@/hooks/use-savings"
import { PurchaseOrder } from "@/types"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { getStatusColor } from "@/utils/get-status-color"
import { formatFriendlyDate } from "@/lib/utils"

interface PurchaseOrderCardProps {
  purchaseOrder: PurchaseOrder
  delay?: number
  detailPagePrefix?: string
  isManagerViewActive?: boolean
  onApprove?: (po: PurchaseOrder) => void
  onReject?: (po: PurchaseOrder) => void
}

export function PurchaseOrderCard({
  purchaseOrder,
  delay = 0,
  detailPagePrefix = "/purchase-orders",
  isManagerViewActive = false,
  onApprove,
  onReject,
}: PurchaseOrderCardProps) {
  const { id, orderNumber, date, status, totalAmount, vendor, items, propertyId, propertyName } = purchaseOrder

  const formattedDate = formatFriendlyDate(date)
  const formattedAmount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(totalAmount)


  const { savingsPercentage } = useSavings()

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow duration-200 ease-in-out">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700/50">
        <h3 className="font-semibold text-lg truncate flex-1 text-gray-800 dark:text-gray-100" title={orderNumber}>
          {orderNumber}
        </h3>
        <div className="flex justify-between items-start mb-2">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(status)}`}>{status}</span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm">
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
            <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
            <span>{formattedAmount}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
            <Package className="h-4 w-4 text-gray-400 dark:text-gray-500" />
            <span>{items} items</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Vendor:</span>
          <span className="text-sm text-gray-600 dark:text-gray-300">{vendor}</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <Building className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Property:</span>
          {propertyName ? (
            <span className="text-sm text-gray-600 dark:text-gray-300">{propertyName}</span>
          ) : (
            <span className="text-sm text-gray-400 dark:text-gray-500 italic">Not linked</span>
          )}
        </div>

        {purchaseOrder.recipientEmail && (
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-gray-400 dark:text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Sent to:</span>
            <span className="text-sm text-gray-600 dark:text-gray-300">{purchaseOrder.recipientEmail}</span>
          </div>
        )}



        <div className="flex gap-2">
          <Badge variant="outline" className="text-sm text-green-600 dark:text-green-400 font-semibold">
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
              Math.round(totalAmount * savingsPercentage / 100),
            )} Savings
          </Badge>
          <Link href={`${detailPagePrefix}/${id}`} className="flex-1">
            <Button className="w-full h-9 text-sm bg-primary text-white group">
              <span className="flex items-center">
                View Details
                <ArrowRight className="h-3.5 w-3.5 ml-1 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Button>
          </Link>
        </div>

        {isManagerViewActive && status === "Pending" && onApprove && onReject && (

          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
            <Button
              variant="outline"
              className="flex-1 h-9 text-sm text-green-600 border-green-500 hover:bg-green-50 dark:text-green-400 dark:border-green-600 dark:hover:bg-green-900/30"
              onClick={() => onApprove(purchaseOrder)}
            >
              <CheckCircle className="h-4 w-4 mr-2" /> Approve
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-9 text-sm text-red-600 border-red-500 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/30"
              onClick={() => onReject(purchaseOrder)}
            >
              <XCircle className="h-4 w-4 mr-2" /> Reject
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
