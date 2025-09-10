"use client"

import React from "react"
import { 
  Eye,
  Send,
  Clock,
  AlertTriangle,
  Mail,
  ChevronDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { ProcessedBatch } from "@/components/batches/types"
import { motion } from "framer-motion"

interface BatchListProps {
  batches: ProcessedBatch[]
  router: any
  formatCurrency: (amount: number) => string
  formatRelativeTime: (date: Date | string) => string
  needsReminder: (batch: ProcessedBatch) => boolean
  handleRemindBatch: (batchId: string) => void
  settings: any
}

export function BatchList({ 
  batches,
  router,
  formatCurrency,
  formatRelativeTime,
  needsReminder,
  handleRemindBatch,
  settings
}: BatchListProps) {
  return (
    <div className="space-y-6">
      {batches.map((batch) => (
        <Collapsible key={batch.id}>
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="group relative rounded-xl border border-gray-200 dark:border-transparent bg-background dark:shadow-md dark:shadow-gray-900/30 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-all duration-300 overflow-hidden"
          >
            {/* Status indicator line */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${
              needsReminder(batch) 
                ? 'bg-gradient-to-r from-red-400 to-red-600' 
                : batch.status === 'Viewed' 
                ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                : batch.status === 'Sent'
                ? 'bg-gradient-to-r from-indigo-400 to-indigo-600'
                : 'bg-gradient-to-r from-amber-400 to-amber-600'
            }`} />
            
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                      needsReminder(batch) 
                        ? 'bg-red-100 dark:bg-red-900/30' 
                        : batch.status === 'Viewed' 
                        ? 'bg-emerald-100 dark:bg-emerald-900/30'
                        : batch.status === 'Sent'
                        ? 'bg-indigo-100 dark:bg-indigo-900/30'
                        : 'bg-amber-100 dark:bg-amber-900/30'
                    }`}>
                      {batch.status === 'Viewed' ? (
                        <Eye className={`h-5 w-5 ${needsReminder(batch) ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                      ) : batch.status === 'Sent' ? (
                        <Send className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                        {batch.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        {batch.status === 'Viewed' && batch.viewedAt ? (
                          <>Viewed {formatRelativeTime(batch.viewedAt)}</>
                        ) : batch.status === 'Sent' && batch.sentAt ? (
                          <>Sent {formatRelativeTime(batch.sentAt)}</>
                        ) : batch.status === 'Scheduled' && batch.scheduledAt ? (
                          <>
                            Scheduled for {new Date(batch.scheduledAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </>
                        ) : (
                          <>Created {formatRelativeTime(batch.createdAt)}</>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200/60 dark:border-gray-700/50">
                      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Purchase Orders</div>
                      <div className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1">{batch.poCount}</div>
                    </div>
                    
                    <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200/60 dark:border-gray-700/50">
                      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Value</div>
                      <div className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1">{formatCurrency(batch.totalValue)}</div>
                    </div>
                    
                    <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200/60 dark:border-gray-700/50">
                      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Savings</div>
                      <div className="text-lg font-bold text-green-600 dark:text-green-400 mt-1">{formatCurrency(batch.totalSavings)}</div>
                    </div>
                    
                    <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200/60 dark:border-gray-700/50">
                      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Recipient</div>
                      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-1 truncate" title={batch.recipientEmail}>
                        {batch.recipientEmail.split('@')[0]}
                      </div>
                    </div>
                  </div>

                  {batch.status === 'Viewed' && batch.viewedAt && (
                    <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
                      needsReminder(batch) 
                        ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800' 
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        needsReminder(batch) ? 'bg-red-400' : 'bg-emerald-400'
                      }`} />
                      Viewed {formatRelativeTime(batch.viewedAt)}
                      {needsReminder(batch) && (
                        <span className="ml-2 text-xs font-semibold">(Action Required)</span>
                      )}
                    </div>
                  )}

                  {batch.status === 'Scheduled' && batch.scheduledAt && (
                    <div className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                      <Clock className="w-4 h-4 mr-2" />
                      Scheduled for {batch.scheduledAt.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })} at {batch.scheduledAt.toLocaleTimeString('en-US', { 
                        hour: 'numeric', 
                        minute: '2-digit',
                        hour12: true 
                      })}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-3 ml-6">
                  <Badge 
                    variant={needsReminder(batch) ? "destructive" : "secondary"}
                    className={`px-3 py-1.5 text-sm font-semibold ${
                      needsReminder(batch) 
                        ? "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700" 
                        : batch.status === 'Viewed'
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-700"
                        : batch.status === 'Sent'
                        ? "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-700"
                        : batch.status === 'Scheduled'
                        ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"
                        : "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {batch.status}
                    {needsReminder(batch) && (
                      <AlertTriangle className="h-3.5 w-3.5 ml-1.5" />
                    )}
                  </Badge>
                  
                  {needsReminder(batch) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemindBatch(batch.id)}
                      className="bg-red-50 text-red-700 border-red-300 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/30 font-medium"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Send Reminder
                    </Button>
                  )}
                  
                  <CollapsibleTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </CollapsibleTrigger>
                </div>
              </div>
            </div>
            
            <CollapsibleContent className="px-6 pb-6">
              <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Purchase Orders List */}
                  <div className="lg:col-span-7">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-base font-bold text-gray-900 dark:text-gray-100">Purchase Orders</h4>
                      <Badge variant="outline" className="text-xs font-medium">
                        {batch.pos.length} items
                      </Badge>
                    </div>
                    <div className="bg-gray-50/50 dark:bg-gray-800/30 rounded-xl p-4 max-h-80 overflow-y-auto">
                      <div className="space-y-3">
                        {batch.pos.map((po, index) => {
                          // Use batch status for individual POs within the batch
                          const poStatus = batch.status
                          
                          return (
                            <motion.div
                            key={po.id} 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="flex items-center p-4 rounded-lg transition-colors group select-none w-full bg-background border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer"
                            onClick={() => router.push(`/purchase-orders/${po.id}`)}
                            title="Click to view PO details"
                          >
                              {/* Status Indicator */}
                              <div className="flex items-center justify-center mr-4">
                                <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                                  poStatus === 'Viewed' 
                                    ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                    : poStatus === 'Sent'
                                    ? 'bg-indigo-100 dark:bg-indigo-900/30'
                                    : poStatus === 'Scheduled'
                                    ? 'bg-amber-100 dark:bg-amber-900/30'
                                    : 'bg-gray-100 dark:bg-gray-800'
                                }`}>
                                  {poStatus === 'Viewed' ? (
                                    <Eye className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                  ) : poStatus === 'Sent' ? (
                                    <Send className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                  ) : poStatus === 'Scheduled' ? (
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
                                    variant="secondary"
                                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                                      poStatus === 'Viewed'
                                        ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-700"
                                        : poStatus === 'Sent'
                                        ? "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-700"
                                        : poStatus === 'Scheduled'
                                        ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"
                                        : "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
                                    }`}
                                  >
                                    {poStatus}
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
                                  {new Date(po.date).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                  })}
                                    {batch.viewedAt && poStatus === 'Viewed' && (
                                      <span className="ml-2 text-green-600 dark:text-green-400">
                                        • Viewed {formatRelativeTime(batch.viewedAt)}
                                      </span>
                                    )}
                                  </div>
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


                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                  
                  {/* Summary and Timeline */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Financial Summary */}
                    <div>
                      <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-4">Financial Summary</h4>
                      <div className="bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-800 dark:to-gray-800/50 rounded-xl p-5 border border-gray-200/60 dark:border-gray-700/50">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center pb-3 border-b border-gray-200/50 dark:border-gray-700/50">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Value</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(batch.totalValue)}</span>
                          </div>
                          <div className="flex justify-between items-center pb-3 border-b border-gray-200/50 dark:border-gray-700/50">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Savings</span>
                            <span className="text-lg font-bold text-green-600 dark:text-green-400">{formatCurrency(batch.totalSavings)}</span>
                          </div>
                          <div className="flex justify-between items-center pb-3 border-b border-gray-200/50 dark:border-gray-700/50">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Items Count</span>
                            <span className="text-base font-bold text-gray-900 dark:text-gray-100">{batch.poCount} POs</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Savings Rate</span>
                            <span className="text-base font-bold text-green-600 dark:text-green-400">
                              {batch.totalValue > 0 ? Math.round((batch.totalSavings / batch.totalValue) * 100) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </motion.div>
        </Collapsible>
      ))}
    </div>
  )
} 