import { v4 as uuidv4 } from 'uuid'
import purchaseOrdersData from "@/data/purchase-orders.json"

export function getNextPOID(propertyId: string, year: number): string {
  // Get current total count from the purchase_orders.json file
  const total = purchaseOrdersData.total || 0
  const poNumber = total + 1 
  const poNumberString = poNumber.toString().padStart(6, '0')
  
  const year_string = year.toString()
  
  return "PO-" + year_string  + "-" + propertyId + "-" + poNumberString
} 