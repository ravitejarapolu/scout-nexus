import { PurchaseOrder, LineItem, Product } from "@/types"
import properties from "@/data/properties.json"
import { getNextPOID } from "./po-counter"

interface GeneratePOOptions {
  propertyId: string
  lineItems: LineItem[]
  orderedBy: string
  supplier: string
  supplierInfo: {
    name: string
    address: string
    city: string
    state: string
    zip: string
    phone: string
    email: string
  }
  buyerNotes?: string
}

// Default address info for properties
const defaultAddressInfo = {
  address: "10707 INDUSTRIPLEX BLVD",
  city: "BATON ROUGE",
  state: "LA",
  zip: "70809",
  phone: "(225) 291 9986",
  fax: ""
}

// Convert a Product to a LineItem
export function convertProductToLineItem(product: Product): LineItem {
  return {
    id: product.id,
    sku: product.sku,
    description: product.name,
    price: product.price,
    uom: product.uom || "EA",
    glcode: "",
    glDescription: "",
    unitNumber: "",
    non_taxable: true,
    quantity: 1
  }
}

// Calculate totals for a purchase order
export function calculatePOTotals(lineItems: LineItem[]): {
  subtotal: number
  shipping: number
  tax: number
  grandTotal: number
} {
  const subtotal = lineItems.reduce((sum, item) => {
    return sum + (item.price * (item.quantity || 1))
  }, 0)

  // Shipping is 5% of subtotal
  const shipping = subtotal * 0.05

  // Calculate tax only for taxable items
  const tax = lineItems.reduce((sum, item) => {
    if (!item.non_taxable) {
      return sum + (item.price * (item.quantity || 1) * 0.08) // 8% tax rate
    }
    return sum
  }, 0)

  const grandTotal = subtotal + shipping + tax

  return {
    subtotal,
    shipping,
    tax,
    grandTotal
  }
}

export function generatePurchaseOrder({
  propertyId = "16",
  lineItems,
  orderedBy = "Alex Johnson",
  supplier = "Chadwell Supply",
  supplierInfo = {
    name: "Chadwell Supply",
    address: "5115 Joanne Kearney Blvd",
    city: "Tampa",
    state: "FL",
    zip: "33619",
    phone: "1-888-341-2423",
    email: "CreditEDITeam@chadwellsupply.com"
  },
  buyerNotes = "Deliver Before 6/10/2025"
}: GeneratePOOptions): PurchaseOrder {
  // Get current year
  const currentYear = new Date().getFullYear()
  
  // Convert property ID to two digits
  const propertyCode =  propertyId ? propertyId.padStart(2, '0') : "01"
  
  // Get property details
  const property = properties.properties.find(p => p.id === propertyId)
  if (!property) {
    throw new Error(`Property with ID ${propertyId} not found`)
  }

  // Generate PO ID (PO-YYYY-PP-XXXXXX)
  const poId = getNextPOID(propertyId, currentYear)

  // Ensure all line items have GL codes
  const validatedLineItems = lineItems.map(item => ({
    ...item,
    glcode: item.glcode || "",
    glDescription: item.glDescription || ""
  }))

  // Calculate totals
  const { subtotal, shipping, tax, grandTotal } = calculatePOTotals(validatedLineItems)

  // Get current date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0]
  
  // Get current date and time for order history
  const now = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(',', '')

  return {
    id: poId,
    date: today,
    status: "Draft",
    totalAmount: grandTotal,
    vendor: supplier,
    items: validatedLineItems.length,
    propertyId,
    propertyName: property.name,
    createdBy: orderedBy,
    lastUpdated: today,
    approvedBy: null,
    notes: `Bulk order for all kitchen appliances for the ${property.name}.`,
    lineItems: validatedLineItems,
    company: "CLK MULTIFAMILY MANAGEMENT",
    wtn: "",
    orderNumber: poId,
    orderDate: today,
    reportDate: today,
    orderStatus: "Draft",
    orderedBy,
    supplier,
    ledgerType: "Expense",
    supplierInfo,
    propertyInfo: defaultAddressInfo,
    shippingInfo: defaultAddressInfo,
    buyerNotes: "",
    orderHistory: [
      {
        date: now,
        event: "Created",
        person: orderedBy
      }
    ],
    orderRouting: {
      currentEvent: "Draft",
      person: "DISTRICT MANAGER",
      comment: "",
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(',', '')
    },
    subtotal,
    shipping,
    tax,
    grandTotal,
    invoiceDetails: {
      invoiceLineItems: [],
      invoiceNumber: "",
      invoiceDate: "",
      invoiceAmount: 0,
      invoiceSubtotal: 0,
      invoiceShipping: 0,
      invoiceTax: 0,
      invoiceGrandTotal: 0,
      invoiceStatus: "",
      fileUrl: "",
      mirn: ""
    }
  }
} 