"use client"

import { motion } from "framer-motion"
import { Eye, Send, Clock, AlertTriangle, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { PurchaseOrder } from "@/types"

// Extend PurchaseOrder with tracking status
export type PurchaseOrderWithTracking = PurchaseOrder & {
  trackingStatus?: 'Pending' | 'Completed' | 'On Hold' | 'Invoiced' | 'Sent to Supplier' | 'Processing' | 'Rejected' | 'Cancelled' | 'Draft' | 'Uploaded'
  sentAt?: Date
  viewedAt?: Date
  scheduledAt?: Date
  recipientEmail: string
  savings?: number
}

interface IndividualPOItemProps {
  po: PurchaseOrderWithTracking
  router: any
  formatCurrency: (amount: number) => string
  formatRelativeTime: (date: Date | string) => string
  needsReminder: (po: any) => boolean
  handleRemindPO: (poId: string) => void
}

export function IndividualPOItem({ 
  po, 
  router, 
  formatCurrency, 
  formatRelativeTime, 
  needsReminder, 
  handleRemindPO 
}: IndividualPOItemProps) {
  const status = po.trackingStatus || (po.viewedAt ? 'Viewed' : po.sentAt ? 'Sent' : 'Scheduled')
  const savingsPercentage = 9 // Default 10% savings
  
  const dateDisplay = () => {
    if (status === 'Viewed' && po.viewedAt) {
      return <>Viewed {formatRelativeTime(po.viewedAt)}</>
    }
    if (status === 'Sent' && po.sentAt) {
      return <>Sent {formatRelativeTime(po.sentAt)}</>
    }
    if (status === 'Scheduled' && po.scheduledAt) {
      return (
        <>
          Scheduled for {new Date(po.scheduledAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })} at {new Date(po.scheduledAt).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          })}
        </>
      )
    }
    return <>Created {formatRelativeTime(po.date)}</>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`flex items-center p-4 rounded-lg transition-colors group select-none w-full bg-background border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer`}
      onClick={() => router.push(`/purchase-orders/${po.id}`)}
      title="Click to view PO details"
    >
      {/* Status Indicator */}
      <div className="flex items-center justify-center mr-4">
        <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${
          needsReminder(po) 
            ? 'bg-red-100 dark:bg-red-900/30' 
            : status === 'Viewed' 
            ? 'bg-emerald-100 dark:bg-emerald-900/30'
            : status === 'Sent'
            ? 'bg-indigo-100 dark:bg-indigo-900/30'
            : status === 'Scheduled'
            ? 'bg-amber-100 dark:bg-amber-900/30'
            : 'bg-gray-100 dark:bg-gray-800'
        }`}>
          {status === 'Viewed' ? (
            <Eye className={`h-4 w-4 ${needsReminder(po) ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
          ) : status === 'Sent' ? (
            <Send className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          ) : status === 'Scheduled' ? (
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          ) : (
            <Clock className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          )}
        </div>
      </div>

      {/* Main Content - PO Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-3 mb-1">
          {/* PO Number */}
          <h4 className="font-bold text-gray-900 dark:text-gray-100 text-base">
            {po.orderNumber}
          </h4>
          
          {/* Status Badge */}
          <Badge 
            variant={needsReminder(po) ? "destructive" : "secondary"}
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              needsReminder(po) 
                ? "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700" 
                : status === 'Viewed'
                ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-700"
                : status === 'Sent'
                ? "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-700"
                : status === 'Scheduled'
                ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"
                : "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
            }`}
          >
            {status}
            {needsReminder(po) && (
              <AlertTriangle className="h-3 w-3 ml-1" />
            )}
          </Badge>
          
          {/* Property Badge */}
          <Badge 
            variant="secondary" 
            className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 text-xs font-medium rounded-full"
          >
            {po.propertyName || 'No Property'}
          </Badge>
        </div>
        
        {/* Vendor and Date */}
        <div className="space-y-0.5">
          <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
            {po.vendor}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {dateDisplay()}
          </div>
          {po.recipientEmail && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Sent to: {po.recipientEmail.split('@')[0]}@{po.recipientEmail.split('@')[1]}
            </div>
          )}
        </div>
      </div>

      {/* Right Section - Amount and Savings */}
      <div className="text-right mr-4">
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {formatCurrency(po.totalAmount)}
        </div>
        <div className="inline-flex items-center bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">
          {formatCurrency(po.savings || 0)} saved
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        {needsReminder(po) && (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              handleRemindPO(po.id)
            }}
            className="bg-red-50 text-red-700 border-red-300 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/30 font-medium"
          >
            <Mail className="h-3 w-3 mr-1" />
            Remind
          </Button>
        )}
      </div>
    </motion.div>
  )
} 