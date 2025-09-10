import { PurchaseOrder, LineItem, Product } from "@/types"
import { convertProductToLineItem, calculatePOTotals } from "./po-generator"

export function addLineItemToPO(po: PurchaseOrder, product: Product): PurchaseOrder {
  // Convert product to line item
  const newLineItem = convertProductToLineItem(product)

  // Add the line item to the PO
  const updatedLineItems = [...po.lineItems, newLineItem]

  // Calculate new totals
  const { subtotal, shipping, tax, grandTotal } = calculatePOTotals(updatedLineItems)

  // Return updated PO
  return {
    ...po,
    lineItems: updatedLineItems,
    items: updatedLineItems.length,
    subtotal,
    shipping,
    tax,
    grandTotal,
    totalAmount: grandTotal
  }
}

export function removeLineItemFromPO(po: PurchaseOrder, lineItemId: string): PurchaseOrder {
  // Remove the line item
  const updatedLineItems = po.lineItems.filter(item => item.id !== lineItemId)

  // Calculate new totals
  const { subtotal, shipping, tax, grandTotal } = calculatePOTotals(updatedLineItems)

  // Return updated PO
  return {
    ...po,
    lineItems: updatedLineItems,
    items: updatedLineItems.length,
    subtotal,
    shipping,
    tax,
    grandTotal,
    totalAmount: grandTotal
  }
}

export function updateLineItemQuantity(po: PurchaseOrder, lineItemId: string, quantity: number): PurchaseOrder {
  // Update the line item quantity
  const updatedLineItems = po.lineItems.map(item => {
    if (item.id === lineItemId) {
      return { ...item, quantity }
    }
    return item
  })

  // Calculate new totals
  const { subtotal, shipping, tax, grandTotal } = calculatePOTotals(updatedLineItems)

  // Return updated PO
  return {
    ...po,
    lineItems: updatedLineItems,
    subtotal,
    shipping,
    tax,
    grandTotal,
    totalAmount: grandTotal
  }
}

export function updateLineItemDetails(
  po: PurchaseOrder,
  lineItemId: string,
  updates: Partial<LineItem>
): PurchaseOrder {
  // Update the line item details
  const updatedLineItems = po.lineItems.map(item => {
    if (item.id === lineItemId) {
      return { ...item, ...updates }
    }
    return item
  })

  // Calculate new totals
  const { subtotal, shipping, tax, grandTotal } = calculatePOTotals(updatedLineItems)

  // Return updated PO
  return {
    ...po,
    lineItems: updatedLineItems,
    subtotal,
    shipping,
    tax,
    grandTotal,
    totalAmount: grandTotal
  }
} 