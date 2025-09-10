"use client"

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

interface SyncStatusData {
  id: string
  propertyName: string
  locationId: string
  syncStatus: string
  budgetSyncStatus: string
  lastSyncAt: string | null
  lastBudgetSyncAt: string | null
  isActive: boolean
  isUnitSyncActive: boolean
  isBudgetSyncActive: boolean
  hasRecentUnitSync: boolean
  hasRecentBudgetSync: boolean
}

interface SyncStatusSummary {
  totalProperties: number
  activeUnitSyncs: number
  activeBudgetSyncs: number
  propertiesWithRecentUnitSync: number
  propertiesWithRecentBudgetSync: number
}

interface SyncStatusResponse {
  success: boolean
  syncStatuses: SyncStatusData[]
  summary: SyncStatusSummary
  organizationExists: boolean
  organizationId: string
  timestamp: string
}

export function useSyncStatusPolling(
  enabled: boolean = false,
  pollInterval: number = 5000, // 5 seconds
  onSyncComplete?: (propertyId: string, syncType: 'unit' | 'budget') => void
) {
  const [syncStatuses, setSyncStatuses] = useState<SyncStatusData[]>([])
  const [summary, setSummary] = useState<SyncStatusSummary | null>(null)
  const [isPolling, setIsPolling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  const fetchSyncStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/organization/properties/sync-status')
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data: SyncStatusResponse = await response.json()
      
      if (data.success) {
        // Check for completed syncs to show notifications
        if (syncStatuses.length > 0) {
          data.syncStatuses.forEach(newStatus => {
            const oldStatus = syncStatuses.find(s => s.id === newStatus.id)
            
            if (oldStatus) {
              // Check for unit sync completion
              if (oldStatus.isUnitSyncActive && !newStatus.isUnitSyncActive) {
                if (newStatus.syncStatus === 'completed') {
                  toast.success(`Units sync completed for ${newStatus.propertyName}`, {
                    description: `Property units have been successfully synchronized.`,
                  })
                  onSyncComplete?.(newStatus.id, 'unit')
                } else if (newStatus.syncStatus === 'failed') {
                  toast.error(`Units sync failed for ${newStatus.propertyName}`, {
                    description: `There was an error syncing units. Please try again.`,
                  })
                }
              }

              // Check for budget sync completion
              if (oldStatus.isBudgetSyncActive && !newStatus.isBudgetSyncActive) {
                if (newStatus.budgetSyncStatus === 'completed') {
                  toast.success(`Budget sync completed for ${newStatus.propertyName}`, {
                    description: `Property budget data has been successfully synchronized.`,
                  })
                  onSyncComplete?.(newStatus.id, 'budget')
                } else if (newStatus.budgetSyncStatus === 'failed') {
                  toast.error(`Budget sync failed for ${newStatus.propertyName}`, {
                    description: `There was an error syncing budget data. Please try again.`,
                  })
                }
              }
            }
          })
        }

        setSyncStatuses(data.syncStatuses)
        setSummary(data.summary)
        setLastUpdated(data.timestamp)
        setError(null)
      } else {
        throw new Error('Failed to fetch sync status')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      console.error('Error fetching sync status:', err)
    }
  }, [syncStatuses, onSyncComplete])

  const startPolling = useCallback(() => {
    setIsPolling(true)
    setError(null)
  }, [])

  const stopPolling = useCallback(() => {
    setIsPolling(false)
  }, [])

  // Auto-start/stop polling based on enabled flag
  useEffect(() => {
    if (enabled && !isPolling) {
      startPolling()
    } else if (!enabled && isPolling) {
      stopPolling()
    }
  }, [enabled, isPolling, startPolling, stopPolling])

  // Polling effect
  useEffect(() => {
    if (!isPolling) return

    // Fetch immediately
    fetchSyncStatus()

    // Set up polling interval
    const interval = setInterval(fetchSyncStatus, pollInterval)

    // Auto-stop polling after 30 minutes to prevent infinite polling
    const timeout = setTimeout(() => {
      console.log('⏰ Auto-stopping sync status polling after 30 minutes')
      stopPolling()
    }, 30 * 60 * 1000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [isPolling, pollInterval, fetchSyncStatus, stopPolling])

  // Auto-stop polling when no active syncs
  useEffect(() => {
    if (isPolling && summary && summary.activeUnitSyncs === 0 && summary.activeBudgetSyncs === 0) {
      // Wait a bit before stopping in case new syncs start
      const timeout = setTimeout(() => {
        if (summary.activeUnitSyncs === 0 && summary.activeBudgetSyncs === 0) {
          console.log('🔄 Auto-stopping sync polling - no active syncs')
          stopPolling()
        }
      }, 10000) // Wait 10 seconds

      return () => clearTimeout(timeout)
    }
  }, [isPolling, summary, stopPolling])

  // Helper functions
  const getPropertySyncStatus = useCallback((propertyId: string) => {
    return syncStatuses.find(status => status.id === propertyId)
  }, [syncStatuses])

  const hasActiveSyncs = useCallback(() => {
    return summary ? (summary.activeUnitSyncs > 0 || summary.activeBudgetSyncs > 0) : false
  }, [summary])

  const getActiveSyncCount = useCallback(() => {
    return summary ? summary.activeUnitSyncs + summary.activeBudgetSyncs : 0
  }, [summary])

  return {
    syncStatuses,
    summary,
    isPolling,
    error,
    lastUpdated,
    startPolling,
    stopPolling,
    fetchSyncStatus,
    getPropertySyncStatus,
    hasActiveSyncs,
    getActiveSyncCount
  }
}
