export interface Product {
  id: string
  sku: string
  name: string
  price: number // Price in cents (e.g., 213499 = $2,134.99)
  category?: string // New field for predefined categories
  image: string
  shippingInfo: string
  orderFrequency?: string
  uom?: string
  vendor?: string
  stockStatus?: string
  stockLevel?: number | null
  colors?: string[]
  rating?: number,
}

export interface LineItem {
  id: string
  sku: string
  price: number
  originalPrice?: number
  description: string
  uom: string
  glcode: string
  glDescription: string
  unitNumber: string
  non_taxable: boolean
  quantity: number
  // Additional product info for PO widget
  image?: string
  vendor?: string
  shippingInfo?: string
  orderFrequency?: string
  stockStatus?: string
  stockLevel?: number | null
  rating?: number
  category?: string
}

// Re-export from context for convenience if needed, or define PO types here

// This is a more generic PO type, ensure it aligns with data/purchase-orders.json structure
// and the needs of components like PurchaseOrderCard
export interface PurchaseOrder {
  id: string
  date: string
  status: string
  totalAmount: number
  vendor: string
  items: number
  propertyId: string
  propertyName: string
  createdBy: string
  lastUpdated: string
  approvedBy: string | null
  notes: string
  lineItems: LineItem[]
  company: string
  wtn: string
  orderNumber: string
  orderDate: string
  reportDate: string
  orderStatus: string
  orderedBy: string
  supplier: string
  ledgerType: string
  supplierInfo: SupplierInfo
  propertyInfo: AddressInfo
  shippingInfo: AddressInfo
  buyerNotes: string
  orderHistory: OrderHistoryItem[]
  orderRouting: OrderRouting
  invoiceDetails: InvoiceDetails
  subtotal: number
  shipping: number
  tax: number
  grandTotal: number
  savings: number
  mirn?: string
  recipientEmail?: string
}

export interface InvoiceDetails {
  invoiceLineItems: InvoiceLineItem[]
  invoiceNumber: string
  invoiceDate: string
  invoiceAmount: number
  invoiceSubtotal: number
  invoiceShipping: number
  invoiceTax: number
  invoiceGrandTotal: number
  invoiceStatus: string
  fileUrl: string
  mirn: string
}

export interface InvoiceLineItem {
  id: string
  quantity: number
  sku: string
  description: string
  unit: string
  price: number
  ext: number
  nontaxable: boolean
}




export interface Property {
  id: string
  name: string
  location?: string
  units?: number
  address?: string
  city?: string
  state?: string
  zip?: string
  phone?: string
  fax?: string
}

export interface User {
  username: string
  // Add other user fields as needed
}

export interface OrderHistoryItem {
  date: string
  event: string
  person: string
}

export interface OrderRouting {
  currentEvent: string
  person: string
  comment: string
  deadline: string
}

export interface SupplierInfo {
  name: string
  poBox: string
  seller: string
  phone: string
}

export interface AddressInfo {
  address: string
  city: string
  state: string
  zip: string
  phone: string
  fax: string
}
