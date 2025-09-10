import { useState, useEffect } from 'react'
import { ColumnFiltersState, SortingState, VisibilityState } from '@tanstack/react-table'

interface PersistedTableState {
  pagination: {
    pageIndex: number
    pageSize: number
  }
  sorting: SortingState
  columnFilters: ColumnFiltersState
  columnVisibility: VisibilityState
}

export function usePersistedTableState(storageKey: string) {
  // Load initial state from localStorage
  const getInitialState = (): PersistedTableState => {
    if (typeof window === 'undefined') {
      return {
        pagination: { pageIndex: 0, pageSize: 15 },
        sorting: [{ id: "propertyName", desc: false }],
        columnFilters: [],
        columnVisibility: {
          locationId: true,
          rpId: true,
          siteId: true,
          lastBudgetSyncAt: true,
          budgetSyncStatus: true,
        }
      }
    }

    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (error) {
      console.error('Error loading persisted table state:', error)
    }

    return {
      pagination: { pageIndex: 0, pageSize: 15 },
      sorting: [{ id: "propertyName", desc: false }],
      columnFilters: [],
      columnVisibility: {
        locationId: true,
        rpId: true,
        siteId: true,
        lastBudgetSyncAt: true,
        budgetSyncStatus: true,
      }
    }
  }

  const [state, setState] = useState<PersistedTableState>(getInitialState)

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state))
      } catch (error) {
        console.error('Error saving persisted table state:', error)
      }
    }
  }, [state, storageKey])

  const updateState = (updates: Partial<PersistedTableState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }

  return {
    state,
    updateState,
    setPagination: (pagination: PersistedTableState['pagination']) => 
      updateState({ pagination }),
    setSorting: (sorting: SortingState) => 
      updateState({ sorting }),
    setColumnFilters: (columnFilters: ColumnFiltersState) => 
      updateState({ columnFilters }),
    setColumnVisibility: (columnVisibility: VisibilityState) => 
      updateState({ columnVisibility }),
    resetState: () => {
      const initialState = getInitialState()
      setState(initialState)
    }
  }
} 