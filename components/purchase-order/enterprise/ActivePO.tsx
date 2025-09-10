"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { FilePenLine, AlertTriangle, X, RefreshCw } from "lucide-react"
import type { BatchedPO } from "../../batches/types"
import { useRouter } from 'next/navigation'
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"

interface ActivePOProps {
  onUpdate: () => void; // Callback to notify parent to refetch its own data
}

function ActivePOSkeleton() {
  return (
    <Card className="mb-6 p-6">
      <div className="flex items-center gap-x-6">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-20" />
          <Skeleton className="h-10 w-20" />
        </div>
      </div>
    </Card>
  )
}

export function ActivePO({ onUpdate }: ActivePOProps) {
  const [po, setPo] = useState<BatchedPO | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const fetchActivePO = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/purchase-orders/active')
      if (!response.ok) {
        throw new Error('Failed to fetch active PO')
      }
      const data = await response.json()
      setPo(data)
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchActivePO()
  }, [])

  const handleDraft = async () => {
    if (!po) return;

    try {
      const response = await fetch(`/api/purchase-orders/${po.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: "Draft", person: "System" }),
      });

      if (!response.ok) throw new Error('Failed to move PO to drafts');

      toast.success(`PO #${po.orderNumber} is now a draft.`);
      setPo(null); // Clear self
      onUpdate(); // Tell parent to update
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleClose = async () => {
    setPo(null);
    onUpdate();
  }

  if (isLoading) {
    return <ActivePOSkeleton />;
  }

  if (error || !po) {
    return (
      <Card className="mb-6 p-6 border-2 border-blue-200 dark:border-blue-800/50 bg-blue-50/30 dark:bg-gray-800/20 relative shadow-md">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="bg-cyan-100 dark:bg-cyan-900/40 rounded-full p-3 w-max h-max">
            <FilePenLine className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
          </div>

          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-medium text-muted-foreground">Active Purchase Order</p>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">No Active Purchase Order</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No active purchase order found.
            </p>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="default" className="text-white" onClick={() => router.push('/marketplace')}>Go to marketplace</Button>
          </div>
        </div>

      </Card>
    )
  }

  const savedAmount = (po.totalAmount / 100) * (9 / 100) // Assuming 9% savings for now
  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  const itemsMissingGLCode = (po.lineItems || []).filter(item => !item.glcode || item.glcode.trim() === '').length;
  const itemsMissingUnitNumber = (po.lineItems || []).filter(item => !item.unitNumber || item.unitNumber.trim() === '').length;

  const validationErrorMessages: string[] = [];
  if (itemsMissingGLCode > 0) {
    validationErrorMessages.push(`Missing GL codes for ${itemsMissingGLCode} line item${itemsMissingGLCode > 1 ? 's' : ''}`);
  }
  if (itemsMissingUnitNumber > 0) {
    validationErrorMessages.push(`Unit numbers required for ${itemsMissingUnitNumber} item${itemsMissingUnitNumber > 1 ? 's' : ''}`);
  }

  const hasValidationErrors = validationErrorMessages.length > 0;

  const handleEdit = () => {
    router.push(`/purchase-orders/${po.id}`)
  }

  return (
    <Card className="mb-6 p-6 border-2 border-blue-200 dark:border-blue-800/50 bg-blue-50/30 dark:bg-gray-800/20 relative shadow-md">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="bg-cyan-100 dark:bg-cyan-900/40 rounded-full p-3 w-max h-max">
          <FilePenLine className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
        </div>

        <div className="flex-1 min-w-[200px]">
          <p className="text-sm font-medium text-muted-foreground">Active Purchase Order</p>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{po.orderNumber}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Created on {new Date(po.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="flex-1 min-w-[200px]">
          <p className="text-sm text-muted-foreground">Property</p>
          <p className="text-lg font-semibold text-foreground">{po.propertyName}</p>
          <p className="text-sm text-muted-foreground">Vendor: {po.vendor}</p>
        </div>

        <div className="flex-1 min-w-[150px]">
          <p className="text-sm text-muted-foreground">Order Details</p>
          <p className="text-lg font-semibold text-foreground">{po.items} Items</p>
          <Badge variant="outline" className="bg-green-100/80 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800/50 font-medium">
            {formatCurrency(savedAmount)} saved
          </Badge>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button onClick={handleEdit}>Edit</Button>
          <Button variant="outline" onClick={handleDraft} disabled={hasValidationErrors}>
            Add to Pipeline
          </Button>
        </div>
      </div>

      {hasValidationErrors && (
        <Alert variant="destructive" className="mt-6 bg-yellow-50 dark:bg-yellow-950/50 border-yellow-200 dark:border-yellow-800/60 text-yellow-800 dark:text-yellow-300">
          <AlertTriangle className="h-4 w-4 !text-yellow-600 dark:!text-yellow-400" />
          <AlertTitle className="font-semibold !text-yellow-800 dark:!text-yellow-200">PO has validation errors</AlertTitle>
          <AlertDescription className="!text-yellow-700 dark:!text-yellow-400/80">
            <ul className="list-disc pl-5 mt-1 text-sm">
              {validationErrorMessages.map((error, i) => <li key={i}>{error}</li>)}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </Card>
  )
} 