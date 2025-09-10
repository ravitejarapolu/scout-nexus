"use client"

import { useState, useEffect } from 'react'
import { toast } from 'sonner'

interface SyncStatus {
  syncStatus: 'idle' | 'syncing' | 'completed' | 'failed'
  unitCount?: number
  lastSyncAt?: string
}

export function useSyncStatus(propertyId: string, initialStatus: SyncStatus, onSyncComplete?: () => void, onStopPolling?: () => void) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(initialStatus)
  const [isPolling, setIsPolling] = useState(false)

  const startPolling = () => {
    setIsPolling(true)
  }

  const stopPolling = () => {
    setIsPolling(false)
  }

  const checkSyncStatus = async () => {
    try {
      const response = await fetch(`/api/organization/properties/sync-status?propertyId=${propertyId}`, {
        method: 'POST'
      })
      if (response.ok) {
        const data = await response.json()
        const property = data.syncStatus
        const newStatus: SyncStatus = {
          syncStatus: property.syncStatus,
          unitCount: property.unitCount || 0,
          lastSyncAt: property.lastSyncAt
        }
        
        setSyncStatus(newStatus)

        // If sync completed, show success toast and stop polling
        if (newStatus.syncStatus === 'completed' && syncStatus.syncStatus === 'syncing') {
          toast.success("Units sync completed", {
            description: `Successfully synced ${newStatus.unitCount || 0} units for this property.`,
            action: {
              label: "View Units",
              onClick: () => console.log("View units for property:", propertyId),
            },
          })
          stopPolling()
          onSyncComplete?.()
          onStopPolling?.()
        }

        // If sync failed, show error toast and stop polling
        if (newStatus.syncStatus === 'failed' && syncStatus.syncStatus === 'syncing') {
          toast.error("Units sync failed", {
            description: "There was an error syncing units for this property. Please try again.",
            action: {
              label: "Retry",
              onClick: () => console.log("Retry sync for property:", propertyId),
            },
          })
          stopPolling()
          onSyncComplete?.()
          onStopPolling?.()
        }
      }
    } catch (error) {
      console.error('Error checking sync status:', error)
    }
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isPolling) {
      // Check immediately
      checkSyncStatus()
      
      // Then poll every 5 seconds (reduced from 2 seconds)
      interval = setInterval(checkSyncStatus, 5000)
      
      // Auto-stop polling after 10 minutes to prevent infinite polling
      const timeout = setTimeout(() => {
        console.log('⏰ Auto-stopping sync polling after 10 minutes')
        stopPolling()
        onStopPolling?.()
      }, 10 * 60 * 1000)
      
      return () => {
        if (interval) {
          clearInterval(interval)
        }
        clearTimeout(timeout)
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [isPolling, propertyId])

  return {
    syncStatus,
    isPolling,
    startPolling,
    stopPolling,
    checkSyncStatus
  }
} 