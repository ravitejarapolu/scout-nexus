"use client"

import { useMemo } from "react"
import { useCurrentPO } from "./use-po-context"
import { Product } from "@/types"

interface POItem extends Product {
  quantityInPO: number
  originalPrice?: number
}

export function useSharedPOWidget() {
  const { 
    lineItems, 
    showPOWidget, 
    setShowPOWidget, 
    handleAddToPO, 
    updateLineItemInPO, 
    removeLineItemFromPO, 
    resetCurrentPO,
    setPOLineItems
  } = useCurrentPO()



  // Convert context line items to POItems for widget compatibility
  // Use the complete product info stored in line items
  const poItems: POItem[] = useMemo(() => {
    return lineItems.map(lineItem => {
      return {
        id: lineItem.sku, // Use SKU as ID for consistency
        sku: lineItem.sku,
        name: lineItem.description || `Product ${lineItem.sku}`,
        price: lineItem.price || 0,
        image: lineItem.image || "/placeholder.jpg",
        shippingInfo: lineItem.shippingInfo || "Standard shipping",
        orderFrequency: lineItem.orderFrequency || "N/A",
        uom: lineItem.uom || "EA",
        vendor: lineItem.vendor || "Unknown",
        stockStatus: lineItem.stockStatus || "Unknown",
        stockLevel: lineItem.stockLevel || null,
        rating: lineItem.rating || undefined,
        category: lineItem.category || "General",
        quantityInPO: lineItem.quantity || 1
      }
    })
  }, [lineItems])

  const handleUpdateQuantity = (productSku: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      // Remove item from PO context (using SKU as ID)
      removeLineItemFromPO(productSku)
    } else {
      // Update quantity in PO context (using SKU as ID)
      updateLineItemInPO(productSku, { quantity: newQuantity })
    }
  }

  const handleSavePO = () => {
    resetCurrentPO()
    setShowPOWidget(false)
  }

  const clearItems = () => {
    resetCurrentPO()
    setShowPOWidget(false)
  }

  return {
    showPOWidget,
    setShowPOWidget,
    poItems,
    handleAddToPO,
    handleUpdateQuantity,
    handleSavePO,
    clearItems,
    setPOLineItems,
    // Default supplier info
    supplierInfo: {
      name: "Chadwell Supply",
      address: "5115 Joanne Kearney Blvd",
      city: "Tampa",
      state: "FL",
      zip: "33619",
      phone: "1-888-341-2423",
      email: "CreditEDITeam@chadwellsupply.com"
    }
  }
} 