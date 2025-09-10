"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { FileClock, X } from "lucide-react"
import type { PurchaseOrder } from "@/types"
import { useRouter } from "next/navigation"

function DashboardActivePOSkeleton() {
  return (
    <Card className="p-3 mb-4">
      <div className="flex items-center gap-x-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="flex-1 space-y-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-6 w-16 rounded-md" />
      </div>
    </Card>
  )
}

export function DashboardActivePO() {
  const [po, setPo] = useState<PurchaseOrder | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const fetchActivePO = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/purchase-orders/active')
      if (!response.ok) {
        // If no active PO is found (404), it's not a critical error, just don't show the component.
        if (response.status === 404) {
          setPo(null)
          return
        }
        throw new Error('Failed to fetch active PO')
      }
      const data = await response.json()
      setPo(data)
    } catch (err: any) {
      setError(err.message)
      // Don't show a toast for this component, it's not a primary feature
      console.error("Failed to fetch active PO:", err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchActivePO()
  }, [])


  const handleNavigate = () => {
    if (po) {
      router.push(`/purchase-orders`);
    }
  }
  
  if (isLoading) {
    return <DashboardActivePOSkeleton />;
  }

  if (error || !po) {
    return null
  }
  
  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  return (
    <div className="relative group">
        <Card 
            className="mb-4 p-3 pr-10 border-green-200 bg-green-50/80 dark:bg-green-900/20 dark:border-green-800/50 hover:shadow-md hover:cursor-pointer transition-shadow"
            onClick={handleNavigate}
        >
            <div className="flex items-center gap-x-3">
                <div className="bg-green-100 dark:bg-green-900/40 rounded-full p-2">
                    <FileClock className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-green-900 dark:text-green-200">
                        {po.orderNumber}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                        {formatCurrency(po.totalAmount / 100)} 
                    </p>
                </div>
                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800/60">
                    Active
                </Badge>
            </div>
        </Card>
    </div>
  )
}
