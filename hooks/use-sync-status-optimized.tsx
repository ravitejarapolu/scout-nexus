"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'

interface SyncStatus {
  syncStatus: 'idle' | 'syncing' | 'completed' | 'failed'
  budgetSyncStatus?: 'idle' | 'syncing' | 'completed' | 'failed'
  unitCount?: number
  lastSyncAt?: string
  lastBudgetSyncAt?: string
}

interface SyncStatusUpdate {
  propertyId: string
  syncType: 'unit' | 'budget'
  status: 'syncing' | 'completed' | 'failed'
  data?: any
}

// Global sync status manager - single source of truth
class SyncStatusManager {
  private static instance: SyncStatusManager
  private subscribers: Map<string, Set<(status: SyncStatus) => void>> = new Map()
  private syncStatuses: Map<string, SyncStatus> = new Map()
  private eventSource: EventSource | null = null
  private fallbackInterval: NodeJS.Timeout | null = null
  private activeSyncs = new Set<string>()
  
  static getInstance(): SyncStatusManager {
    if (!SyncStatusManager.instance) {
      SyncStatusManager.instance = new SyncStatusManager()
    }
    return SyncStatusManager.instance
  }

  // Subscribe to sync status updates for a specific property
  subscribe(propertyId: string, callback: (status: SyncStatus) => void): () => void {
    if (!this.subscribers.has(propertyId)) {
      this.subscribers.set(propertyId, new Set())
    }
    this.subscribers.get(propertyId)!.add(callback)

    // Start monitoring if this is the first subscription
    if (this.subscribers.size === 1) {
      this.startMonitoring()
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.get(propertyId)?.delete(callback)
      if (this.subscribers.get(propertyId)?.size === 0) {
        this.subscribers.delete(propertyId)
      }
      
      // Stop monitoring if no more subscribers
      if (this.subscribers.size === 0) {
        this.stopMonitoring()
      }
    }
  }

  // Notify sync start
  notifySyncStart(propertyId: string, syncType: 'unit' | 'budget') {
    this.activeSyncs.add(`${propertyId}-${syncType}`)
    
    const current = this.syncStatuses.get(propertyId) || { syncStatus: 'idle' }
    const updated = { 
      ...current,
      [syncType === 'unit' ? 'syncStatus' : 'budgetSyncStatus']: 'syncing' as const
    }
    
    this.syncStatuses.set(propertyId, updated)
    this.notifySubscribers(propertyId, updated)
    
    // Start monitoring if not already started
    if (this.activeSyncs.size === 1) {
      this.startMonitoring()
    }
  }

  // Update sync status (called by webhook or polling)
  updateSyncStatus(propertyId: string, updates: Partial<SyncStatus>) {
    const current = this.syncStatuses.get(propertyId) || { syncStatus: 'idle' }
    const updated = { ...current, ...updates }
    
    this.syncStatuses.set(propertyId, updated)
    this.notifySubscribers(propertyId, updated)

    // Check if sync completed/failed and remove from active syncs
    if (updates.syncStatus === 'completed' || updates.syncStatus === 'failed') {
      this.activeSyncs.delete(`${propertyId}-unit`)
    }
    if (updates.budgetSyncStatus === 'completed' || updates.budgetSyncStatus === 'failed') {
      this.activeSyncs.delete(`${propertyId}-budget`)
    }

    // Stop monitoring if no active syncs
    if (this.activeSyncs.size === 0) {
      setTimeout(() => {
        if (this.activeSyncs.size === 0) {
          this.stopMonitoring()
        }
      }, 5000) // Wait 5 seconds before stopping
    }
  }

  private notifySubscribers(propertyId: string, status: SyncStatus) {
    this.subscribers.get(propertyId)?.forEach(callback => callback(status))
  }

  private startMonitoring() {
    console.log('🔄 Starting optimized sync monitoring')
    
    // Try to use Server-Sent Events first (webhook alternative)
    this.setupEventSource()
    
    // Fallback to minimal polling only when there are active syncs
    this.setupFallbackPolling()
  }

  private stopMonitoring() {
    console.log('🔄 Stopping sync monitoring')
    
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    
    if (this.fallbackInterval) {
      clearInterval(this.fallbackInterval)
      this.fallbackInterval = null
    }
  }

  private setupEventSource() {
    try {
      // Create SSE connection for real-time updates
      this.eventSource = new EventSource('/api/organization/properties/sync-status/stream')
      
      this.eventSource.onmessage = (event) => {
        try {
          const update: SyncStatusUpdate = JSON.parse(event.data)
          this.handleSyncUpdate(update)
        } catch (error) {
          console.error('Error parsing SSE data:', error)
        }
      }
      
      this.eventSource.onerror = (error) => {
        console.warn('SSE connection error, falling back to polling:', error)
        this.eventSource?.close()
        this.eventSource = null
      }
    } catch (error) {
      console.warn('SSE not supported, using polling fallback')
    }
  }

  private setupFallbackPolling() {
    // Only poll when there are active syncs and no SSE connection
    this.fallbackInterval = setInterval(async () => {
      if (this.activeSyncs.size === 0) return
      
      // Only fetch status for properties with active syncs
      const activePropertyIds = Array.from(this.activeSyncs).map(key => key.split('-')[0])
      const uniquePropertyIds = [...new Set(activePropertyIds)]
      
      for (const propertyId of uniquePropertyIds) {
        try {
          const response = await fetch(`/api/organization/properties/sync-status?propertyId=${propertyId}`)
          if (response.ok) {
            const data = await response.json()
            if (data.success) {
              this.updateSyncStatus(propertyId, {
                syncStatus: data.syncStatus.syncStatus,
                budgetSyncStatus: data.syncStatus.budgetSyncStatus,
                unitCount: data.syncStatus.unitCount,
                lastSyncAt: data.syncStatus.lastSyncAt,
                lastBudgetSyncAt: data.syncStatus.lastBudgetSyncAt
              })
            }
          }
        } catch (error) {
          console.error(`Error polling sync status for property ${propertyId}:`, error)
        }
      }
    }, 10000) // Poll every 10 seconds only for active syncs
  }

  private handleSyncUpdate(update: SyncStatusUpdate) {
    const { propertyId, syncType, status, data } = update
    
    const current = this.syncStatuses.get(propertyId) || { syncStatus: 'idle' }
    const updated = {
      ...current,
      [syncType === 'unit' ? 'syncStatus' : 'budgetSyncStatus']: status,
      ...(data && { 
        unitCount: data.unitCount,
        lastSyncAt: data.lastSyncAt,
        lastBudgetSyncAt: data.lastBudgetSyncAt
      })
    }
    
    this.updateSyncStatus(propertyId, updated)
    
    // Show toast notifications
    if (status === 'completed') {
      toast.success(`${syncType === 'unit' ? 'Units' : 'Budget'} sync completed`, {
        description: `Successfully synced ${syncType === 'unit' ? 'units' : 'budget'} for property.`,
      })
    } else if (status === 'failed') {
      toast.error(`${syncType === 'unit' ? 'Units' : 'Budget'} sync failed`, {
        description: `There was an error syncing ${syncType === 'unit' ? 'units' : 'budget'}. Please try again.`,
      })
    }
  }
}

// Optimized hook for sync status
export function useOptimizedSyncStatus(
  propertyId: string, 
  initialStatus: SyncStatus
) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(initialStatus)
  const manager = useRef(SyncStatusManager.getInstance())

  // Subscribe to sync status updates
  useEffect(() => {
    const unsubscribe = manager.current.subscribe(propertyId, setSyncStatus)
    return unsubscribe
  }, [propertyId])

  // Start sync function
  const startSync = useCallback((syncType: 'unit' | 'budget') => {
    manager.current.notifySyncStart(propertyId, syncType)
  }, [propertyId])

  return {
    syncStatus,
    startSync,
    isUnitSyncing: syncStatus.syncStatus === 'syncing',
    isBudgetSyncing: syncStatus.budgetSyncStatus === 'syncing'
  }
}

// Global hook for monitoring all sync activities
export function useGlobalSyncMonitor() {
  const [activeSyncs, setActiveSyncs] = useState(0)
  const manager = useRef(SyncStatusManager.getInstance())
  
  // This would need to be implemented to track global sync count
  // For now, just return basic info
  return {
    activeSyncs,
    hasActiveSyncs: activeSyncs > 0
  }
}
