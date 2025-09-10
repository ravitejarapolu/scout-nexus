"use client"

import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { 
  FileText, 
  AlertTriangle, 
  Layers, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Pause, 
  Receipt, 
  Send, 
  Ban,
  FileCheck,
  Upload
} from "lucide-react"

interface DashboardStatsProps {
  type: 'individual' | 'batch'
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
    needAttention: number
    totalValue: number
  }
  formatCurrency: (amount: number) => string
}

export function DashboardStats({ type, stats, formatCurrency }: DashboardStatsProps) {
  const statusCards = [
    {
      title: type === 'individual' ? 'Total POs' : 'Total Batches',
      value: stats.total,
      icon: type === 'individual' ? FileText : Layers,
      color: 'blue',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Total Value',
      value: formatCurrency(stats.totalValue),
      icon: 'dollar',
      color: 'green',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
      textColor: 'text-yellow-600 dark:text-yellow-400'
    },
    {
      title: 'Processing',
      value: stats.processing,
      icon: FileCheck,
      color: 'blue',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: 'emerald',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/20',
      textColor: 'text-emerald-600 dark:text-emerald-400'
    },
    {
      title: 'On Hold',
      value: stats.onHold,
      icon: Pause,
      color: 'orange',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
      textColor: 'text-orange-600 dark:text-orange-400'
    },
    {
      title: 'Invoiced',
      value: stats.invoiced,
      icon: Receipt,
      color: 'purple',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Sent to Supplier',
      value: stats.sentToSupplier,
      icon: Send,
      color: 'indigo',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900/20',
      textColor: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      color: 'red',
      bgColor: 'bg-red-100 dark:bg-red-900/20',
      textColor: 'text-red-600 dark:text-red-400'
    },
    {
      title: 'Cancelled',
      value: stats.cancelled,
      icon: Ban,
      color: 'gray',
      bgColor: 'bg-gray-100 dark:bg-gray-900/20',
      textColor: 'text-gray-600 dark:text-gray-400'
    },
    {
      title: 'Draft',
      value: stats.draft,
      icon: FileText,
      color: 'slate',
      bgColor: 'bg-slate-100 dark:bg-slate-900/20',
      textColor: 'text-slate-600 dark:text-slate-400'
    },
    {
      title: 'Uploaded',
      value: stats.uploaded,
      icon: Upload,
      color: 'cyan',
      bgColor: 'bg-cyan-100 dark:bg-cyan-900/20',
      textColor: 'text-cyan-600 dark:text-cyan-400'
    },
    {
      title: 'Need Attention',
      value: stats.needAttention,
      icon: AlertTriangle,
      color: 'red',
      bgColor: 'bg-red-100 dark:bg-red-900/20',
      textColor: 'text-red-600 dark:text-red-400',
      subtitle: '>30 days viewed'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-6">
      {statusCards.map((card, index) => (
        <Card key={index}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate">
                  {card.title}
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {typeof card.value === 'string' ? card.value : card.value.toLocaleString()}
                </p>
                {card.subtitle && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{card.subtitle}</p>
                )}
              </div>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${card.bgColor} flex-shrink-0`}>
                {card.icon === 'dollar' ? (
                  <span className="text-xs font-bold text-green-600 dark:text-green-400">$</span>
                ) : (
                  React.createElement(card.icon, { className: `h-4 w-4 ${card.textColor}` })
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
} 