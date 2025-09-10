"use client"

import type React from "react"
import { createContext, useContext, useState, type ReactNode, useCallback, useEffect } from "react"
import { Product, LineItem } from "@/types"
import { getNextPOID } from "@/utils/po-counter"
import { useSavings } from "@/hooks/use-savings"

const PO_STORAGE_KEY = "scout-current-po-items"
const PO_WIDGET_VISIBILITY_KEY = "scout-po-widget-visibility"

interface CurrentPOContextType {
  lineItems: LineItem[]
  addProductToPO: (product: Product, quantity: number) => void
  updateLineItemInPO: (lineItemId: string, updatedFields: Partial<LineItem>) => void
  removeLineItemFromPO: (lineItemId: string) => void
  resetCurrentPO: () => void
  getNewPoId: () => string
  showPOWidget: boolean
  setShowPOWidget: (show: boolean) => void
  handleAddToPO: (product: Product) => void
  setPOLineItems: (items: LineItem[]) => void
}

const CurrentPOContext = createContext<CurrentPOContextType | undefined>(undefined)

// Helper functions for localStorage
const saveToStorage = (items: LineItem[]) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PO_STORAGE_KEY, JSON.stringify(items))
    }
  } catch (error) {
    console.warn('Failed to save PO items to localStorage:', error)
  }
}

const loadFromStorage = (): LineItem[] => {
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(PO_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    }
  } catch (error) {
    console.warn('Failed to load PO items from localStorage:', error)
  }
  return []
}

const saveWidgetVisibility = (isVisible: boolean) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PO_WIDGET_VISIBILITY_KEY, JSON.stringify(isVisible))
    }
  } catch (error) {
    console.warn('Failed to save PO widget visibility to localStorage:', error)
  }
}

const loadWidgetVisibility = (): boolean => {
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(PO_WIDGET_VISIBILITY_KEY)
      return stored ? JSON.parse(stored) : false
    }
  } catch (error) {
    console.warn('Failed to load PO widget visibility from localStorage:', error)
  }
  return false
}

export const CurrentPOProvider = ({ children }: { children: ReactNode }) => {
  const [lineItems, setLineItems] = useState<LineItem[]>([])
  const [showPOWidget, setShowPOWidget] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [debouncedLineItems, setDebouncedLineItems] = useState<LineItem[]>([])
  const { savingsPercentage } = useSavings()

  const setPOLineItems = (items: LineItem[]) => {
    setLineItems(items);
    setShowPOWidget(items.length > 0);
  };

  // Load from localStorage on client-side mount
  useEffect(() => {
    setIsClient(true)
    const storedItems = loadFromStorage()
    const storedVisibility = loadWidgetVisibility()
    
    console.log('🔄 Loading PO state from localStorage:')
    console.log('🔄 Stored items:', storedItems.length)
    console.log('🔄 Stored visibility:', storedVisibility)
    
    if (storedItems.length > 0) {
      // Validate stored items - make sure they have required fields
      const validItems = storedItems.filter(item => {
        const isValid = item.sku && item.quantity && item.price !== undefined
        if (!isValid) {
          console.warn('🧹 Removing invalid line item:', item)
        }
        return isValid
      })
      
      if (validItems.length !== storedItems.length) {
        console.log('🧹 Cleaned up invalid items. Valid items:', validItems.length)
        saveToStorage(validItems) // Save cleaned data back
      }
      
      setLineItems(validItems)
      setDebouncedLineItems(validItems)
      if (validItems.length > 0) {
        setShowPOWidget(storedVisibility) // Use stored visibility state
      }
    }
  }, [])

  // Debounce lineItems changes to prevent excessive localStorage writes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLineItems(lineItems)
    }, 300)
    return () => clearTimeout(timer)
  }, [lineItems])

  // Save to localStorage only when debounced lineItems change (only on client-side)
  useEffect(() => {
    if (isClient) {
      saveToStorage(debouncedLineItems)
      // Show widget if there are items, hide if no items
      if (debouncedLineItems.length > 0) {
        setShowPOWidget(true)
      } else if (debouncedLineItems.length === 0 && showPOWidget) {
        setShowPOWidget(false)
      }
    }
  }, [debouncedLineItems, isClient, showPOWidget])

  // Save widget visibility whenever it changes (only on client-side) with debouncing
  useEffect(() => {
    if (isClient) {
      const timer = setTimeout(() => {
        saveWidgetVisibility(showPOWidget)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [showPOWidget, isClient])

  // Use a default user instead of requiring auth
  const defaultUser = { username: "Default User" }

  const getNewPoId = () => {
    const currentYear = new Date().getFullYear()
    const propertyId = "16"
    return getNextPOID(propertyId, currentYear)
  }

  const calculateTotals = (items: LineItem[]) => {
    return items.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0)
  }

  const addProductToPO = useCallback((product: Product, quantity: number) => {
    // Check if product already exists in PO by SKU (not ID)
    const existingItemIndex = lineItems.findIndex(item => item.sku === product.sku)
    
    // Calculate discounted price
    const discountMultiplier = (100 - savingsPercentage) / 100
    const discountedPrice = Math.round(product.price * discountMultiplier)
    
    let updatedLineItems: LineItem[]
    let isNewItem = false
    
    if (existingItemIndex >= 0) {
      // Update existing item quantity
      updatedLineItems = lineItems.map((item, index) => {
        if (index === existingItemIndex) {
          return { ...item, quantity: (item.quantity || 0) + quantity }
        }
        return item
      })
    } else {
      // Add new item - use SKU as ID for consistency and store complete product info
      const newLineItem: LineItem = {
        id: product.sku, // Use SKU as unique identifier
        sku: product.sku,
        price: discountedPrice, // Use discounted price
        description: product.name,
        uom: product.uom || "EA",
        glcode: "",
        glDescription: "",
        unitNumber: "",
        non_taxable: true,
        quantity: quantity,
        // Store additional product info for PO widget
        image: product.image,
        vendor: product.vendor,
        shippingInfo: product.shippingInfo,
        orderFrequency: product.orderFrequency,
        stockStatus: product.stockStatus,
        stockLevel: product.stockLevel,
        rating: product.rating,
        category: product.category
      }
      updatedLineItems = [...lineItems, newLineItem]
      isNewItem = true
    }

    setLineItems(updatedLineItems)
    
    // Automatically show PO widget when items are added
    if (updatedLineItems.length > 0) {
      setShowPOWidget(true)
    }
    
    return { isNewItem, existingQuantity: existingItemIndex >= 0 ? lineItems[existingItemIndex].quantity || 0 : 0 }
  }, [lineItems, savingsPercentage])

  const updateLineItemInPO = useCallback((lineItemId: string, updatedFields: Partial<LineItem>) => {
    const updatedLineItems = lineItems.map((item) => {
      if (item.id === lineItemId) {
        return { ...item, ...updatedFields }
      }
      return item
    })
    setLineItems(updatedLineItems)
  }, [lineItems])

  const removeLineItemFromPO = useCallback((lineItemId: string) => {
    const updatedLineItems = lineItems.filter((item) => item.id !== lineItemId)
    setLineItems(updatedLineItems)
  }, [lineItems])

  const resetCurrentPO = useCallback(() => {
    setLineItems([])
    setShowPOWidget(false)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(PO_STORAGE_KEY)
      localStorage.removeItem(PO_WIDGET_VISIBILITY_KEY)
    }
  }, [])

  // Shared handler for adding products to PO
  const handleAddToPO = useCallback((product: Product) => {
    addProductToPO(product, 1)
    setShowPOWidget(true)
  }, [addProductToPO])

  return (
    <CurrentPOContext.Provider
      value={{
        lineItems,
        addProductToPO,
        updateLineItemInPO,
        removeLineItemFromPO,
        resetCurrentPO,
        getNewPoId,
        showPOWidget,
        setShowPOWidget,
        handleAddToPO,
        setPOLineItems
      }}
    >
      {children}
    </CurrentPOContext.Provider>
  )
}

export const useCurrentPO = () => {
  const context = useContext(CurrentPOContext)
  if (context === undefined) {
    throw new Error("useCurrentPO must be used within a CurrentPOProvider")
  }
  return context
}
