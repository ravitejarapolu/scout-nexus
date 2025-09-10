"use client"

import { createContext, useContext, useEffect, useState, useCallback } from "react"

export interface ProductComparisonData {
  productId: string
  sku: string
  name: string
  price: number // Price in cents (e.g., 3129 = $31.29)
  vendor: string
  uom?: string
  shippingInfo: string
  orderFrequency?: string
  stockStatus?: string
  stockLevel?: number | null
  rating?: number
  image: string
  category?: string
}

interface ProductComparisonContextType {
  comparisonData: ProductComparisonData | null
  setComparisonData: (data: ProductComparisonData | null) => void
  clearComparisonData: () => void
  hasComparisonData: boolean
}

const ProductComparisonContext = createContext<ProductComparisonContextType | undefined>(undefined)

export function ProductComparisonProvider({ children }: { children: React.ReactNode }) {
  const [comparisonData, setComparisonDataState] = useState<ProductComparisonData | null>(() => {
    // Try to load comparison data from sessionStorage during initialization
    if (typeof window !== "undefined") {
      const savedData = sessionStorage.getItem("productComparisonData")
      if (savedData) {
        try {
          return JSON.parse(savedData)
        } catch (error) {
          console.error("Error parsing comparison data:", error)
          sessionStorage.removeItem("productComparisonData")
        }
      }
    }
    return null
  })

  // Save comparison data to sessionStorage whenever it changes
  useEffect(() => {
    if (comparisonData) {
      sessionStorage.setItem("productComparisonData", JSON.stringify(comparisonData))
    } else {
      sessionStorage.removeItem("productComparisonData")
    }
  }, [comparisonData])

  const setComparisonData = useCallback((data: ProductComparisonData | null) => {
    setComparisonDataState(data)
  }, [])

  const clearComparisonData = useCallback(() => {
    setComparisonDataState(null)
  }, [])

  const hasComparisonData = comparisonData !== null

  return (
    <ProductComparisonContext.Provider
      value={{
        comparisonData,
        setComparisonData,
        clearComparisonData,
        hasComparisonData,
      }}
    >
      {children}
    </ProductComparisonContext.Provider>
  )
}

export function useProductComparison() {
  const context = useContext(ProductComparisonContext)
  if (context === undefined) {
    throw new Error("useProductComparison must be used within a ProductComparisonProvider")
  }
  return context
} 