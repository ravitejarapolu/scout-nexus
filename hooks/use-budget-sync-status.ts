import { useState, useEffect } from 'react'

interface BudgetSyncStatusProps {
  budgetSyncStatus: string
  lastBudgetSyncAt?: Date | string | null
}

interface BudgetSyncStatus {
  budgetSyncStatus: string
  lastBudgetSyncAt?: Date | string | null
}

export const useBudgetSyncStatus = (
  propertyId: string,
  initialStatus: BudgetSyncStatusProps,
  onRefresh?: () => void,
  onStopPolling?: () => void
) => {
  const [budgetSyncStatus, setBudgetSyncStatus] = useState<BudgetSyncStatus>(initialStatus)
  const [isPolling, setIsPolling] = useState(false)
  const [pollCount, setPollCount] = useState(0)

  // Maximum polls before stopping (prevent infinite polling)
  const MAX_POLLS = 60 // 5 minutes at 5-second intervals

  const startPolling = () => {
    setIsPolling(true)
    setPollCount(0)
  }

  const stopPolling = () => {
    setIsPolling(false)
    setPollCount(0)
    onStopPolling?.()
  }

  useEffect(() => {
    if (!isPolling) return

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/organization/properties/sync-status?propertyId=${propertyId}`, {
          method: 'POST'
        })
        if (response.ok) {
          const data = await response.json()
          const propertyData = data.syncStatus
          const newStatus = {
            budgetSyncStatus: propertyData.budgetSyncStatus || 'idle',
            lastBudgetSyncAt: propertyData.lastBudgetSyncAt
          }

          setBudgetSyncStatus(newStatus)

          // Stop polling if sync is complete or failed
          if (newStatus.budgetSyncStatus === 'completed' || newStatus.budgetSyncStatus === 'failed') {
            stopPolling()
            onRefresh?.()
          }

          // Increment poll count
          setPollCount(prev => {
            const newCount = prev + 1
            if (newCount >= MAX_POLLS) {
              console.warn('Budget sync polling stopped due to max polls reached')
              stopPolling()
            }
            return newCount
          })
        }
      } catch (error) {
        console.error('Error polling budget sync status:', error)
        // Don't stop polling on error, might be temporary
      }
    }, 5000) // Poll every 5 seconds

    return () => clearInterval(pollInterval)
  }, [isPolling, propertyId, onRefresh])

  return {
    budgetSyncStatus,
    isPolling,
    startPolling,
    stopPolling,
    pollCount
  }
}