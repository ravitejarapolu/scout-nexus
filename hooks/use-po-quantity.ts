import { useCurrentPO } from "./use-po-context"
import { Product } from "@/types"

export function usePOQuantity() {
  const { lineItems, addProductToPO, removeLineItemFromPO, updateLineItemInPO, setShowPOWidget } = useCurrentPO()

  // Get current quantity for a product in PO using vendor + SKU combination
  const getCurrentQuantity = (product: Product) => {
    const existingItem = lineItems.find(item => 
      item.sku === product.sku && item.vendor === product.vendor
    )
    return existingItem?.quantity || 0
  }

  // Handle quantity changes for a product
  const handleQuantityChange = (product: Product, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeLineItemFromPO(product.sku)
    } else {
      const currentQuantity = getCurrentQuantity(product)
      if (currentQuantity === 0) {
        addProductToPO(product, newQuantity)
      } else {
        // For existing items, update the quantity directly
        const existingItem = lineItems.find(item => 
          item.sku === product.sku && item.vendor === product.vendor
        )
        if (existingItem) {
          updateLineItemInPO(existingItem.id, { quantity: newQuantity })
        }
      }
    }
  }

  // Check if a product is in the PO
  const isProductInPO = (product: Product) => {
    return getCurrentQuantity(product) > 0
  }

  // Get the existing line item for a product
  const getExistingLineItem = (product: Product) => {
    return lineItems.find(item => 
      item.sku === product.sku && item.vendor === product.vendor
    )
  }

  return {
    getCurrentQuantity,
    handleQuantityChange,
    isProductInPO,
    getExistingLineItem,
    lineItems,
    setShowPOWidget
  }
}
