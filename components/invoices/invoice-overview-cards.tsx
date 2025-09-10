"use client"

import { Card, CardContent } from "@/components/ui/card"
import { FileText, CheckCircle, AlertTriangle, TrendingUp } from "lucide-react"
import { AIMatchOverviewLoading } from "./ai-match-loading"

interface InvoiceOverviewCardsProps {
  stats: {
    totalInvoices: number
    autoMatched: number
    needsReview: number
    matchPercentage: number
  }
  isAIMatching?: boolean
}

export function InvoiceOverviewCards({ stats, isAIMatching = false }: InvoiceOverviewCardsProps) {
  // Show loading state when AI matching is in progress
  if (isAIMatching) {
    return <AIMatchOverviewLoading />
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Invoices
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalInvoices}</p>
            </div>
            <div className="h-8 w-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
              <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Auto Matched</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.autoMatched}</p>
            </div>
            <div className="h-8 w-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Needs Review</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.needsReview}</p>
            </div>
            <div className="h-8 w-8 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Match Percentage</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.matchPercentage}%</p>
            </div>
            <div className="h-8 w-8 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 