"use client"
import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import {
  ChevronLeft,
  FileText,
  CheckCircle,
  Download,
  Printer,
  Check,
  X,
  AlertCircle,
  Send,
  MoreHorizontal,
  Archive,
  MessageSquareWarning,
  Sparkles,
  FilePenLine,
  ReceiptText,
  Truck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { AnimatePresence } from "framer-motion"
import { ExportOptionsModal } from "@/components/purchase-order/export-options-modal"
import { Checkbox } from "@/components/ui/checkbox"
import properties from "@/data/properties.json"
import { PurchaseOrder, LineItem, InvoiceLineItem } from "@/types"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useIsMobile } from "@/hooks/use-mobile"
import { getStatusColor } from "@/utils/get-status-color"
import { SavingsProvider, useSavings } from "@/hooks/use-savings"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ClarificationModal } from "@/components/invoices/clarification-modal"
import { formatFriendlyDate, formatFriendlyDateOnly } from "@/lib/utils"

interface Project {
  id: string
  name: string
  location: string
  units: number
}

// Sample work property data
const workProperties: Project[] = (properties.properties || []).map((prop: any) => ({
  ...prop,
  units: prop.units === null ? 0 : prop.units,
}))

// Helper function to ensure data matches PurchaseOrder type
const ensureValidPurchaseOrder = (po: any): PurchaseOrder => {
  return {
    id: po.id,
    date: po.date,
    status: po.status,
    totalAmount: po.totalAmount,
    vendor: po.vendor,
    items: po.items,
    propertyId: po.propertyId || null,
    propertyName: po.propertyName || null,
    createdBy: po.createdBy,
    lastUpdated: po.lastUpdated,
    approvedBy: po.approvedBy || null,
    notes: po.notes || "",
    lineItems: po.lineItems || [],
    company: po.company || "",
    wtn: po.wtn || "",
    orderNumber: po.orderNumber || "",
    orderDate: po.orderDate || "",
    reportDate: po.reportDate || "",
    orderStatus: po.orderStatus || po.status,
    orderedBy: po.orderedBy || "",
    supplier: po.supplier || "",
    ledgerType: po.ledgerType || "Expense",
    supplierInfo: {
      name: po.supplierInfo?.name || "",
      poBox: po.supplierInfo?.poBox || "",
      seller: po.supplierInfo?.seller || "",
      phone: po.supplierInfo?.phone || ""
    },
    propertyInfo: {
      address: po.propertyInfo?.address || "",
      city: po.propertyInfo?.city || "",
      state: po.propertyInfo?.state || "",
      zip: po.propertyInfo?.zip || "",
      phone: po.propertyInfo?.phone || "",
      fax: po.propertyInfo?.fax || ""
    },
    shippingInfo: {
      address: po.shippingInfo?.address || "",
      city: po.shippingInfo?.city || "",
      state: po.shippingInfo?.state || "",
      zip: po.shippingInfo?.zip || "",
      phone: po.shippingInfo?.phone || "",
      fax: po.shippingInfo?.fax || ""
    },
    buyerNotes: po.buyerNotes || "",
    orderHistory: po.orderHistory || [],
    orderRouting: {
      currentEvent: po.orderRouting?.currentEvent || "Draft",
      person: po.orderRouting?.person || "",
      comment: po.orderRouting?.comment || "",
      deadline: po.orderRouting?.deadline || ""
    },
    subtotal: po.subtotal || 0,
    savings: po.subtotal * (0.09),
    shipping: po.shipping || 0,
    tax: po.tax || 0,
    grandTotal: po.grandTotal || 0,
    invoiceDetails: po.invoiceDetails || undefined,
    mirn: po.mirn || ""
  }
}

interface Discrepancy {
  id: string
  message: string
  poValue: number | string
  invoiceValue: number | string
  type: "lineItemPrice" | "lineItemQuantity" | "lineItemExtension" | "subtotal" | "shipping" | "tax" | "grandTotal"
}

function InvoiceDetailDashboard() {
  const router = useRouter()
  const params = useParams()
  const invoiceId = params?.id as string
  const isMobile = useIsMobile()
  
  // Call useSavings at the top of the component to avoid hook order issues
  const { savingsPercentage } = useSavings()

  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false)
  const [isSendModalOpen, setIsSendModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [invoice, setInvoice] = useState<PurchaseOrder | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editedInvoice, setEditedInvoice] = useState<PurchaseOrder | null>(null)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [exportMode, setExportMode] = useState<"report" | "export">("export")
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false)
  const [acknowledgedDiscrepancies, setAcknowledgedDiscrepancies] = useState<Set<string>>(new Set())
  const [isReviewOpen, setIsReviewOpen] = useState(false)
  const [reviewComment, setReviewComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isClarificationModalOpen, setIsClarificationModalOpen] = useState(false)
  const [clarificationComment, setClarificationComment] = useState("")
  const [clarificationError, setClarificationError] = useState<string>("")
  const [isClarificationLoading, setIsClarificationLoading] = useState(false)
  const [isPageLoading, setIsPageLoading] = useState(true)

  // Fetch the invoice by ID from the backend
  useEffect(() => {
    if (!invoiceId) return

    const fetchInvoice = async () => {
      try {
        setIsPageLoading(true)
        setErrorMessage(null)
        
        const response = await fetch(`/api/invoices/${invoiceId}`)
        
        if (!response.ok) {
          throw new Error(`Failed to fetch invoice: ${response.status}`)
        }
        
        const data = await response.json()
        setInvoice(data)
      } catch (error) {
        console.error('Error fetching invoice:', error)
        setErrorMessage('Failed to load invoice data. Please try again.')
      } finally {
        setIsPageLoading(false)
      }
    }

    fetchInvoice()
  }, [invoiceId, router])

  useEffect(() => {
    if (invoice) {
      setEditedInvoice(ensureValidPurchaseOrder(invoice))
      // Reset acknowledged discrepancies when invoice changes
      setAcknowledgedDiscrepancies(new Set())
    }
  }, [invoice])

  // Close success/error messages after a delay
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null)
        setErrorMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [successMessage, errorMessage])

  const formatCurrency = (amount: number) => {
    const rounded = Math.round(amount * 100) / 100 // Round to 2 decimal places
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(rounded)
  }

  const calculatedDiscrepancies = useMemo(() => {
    if (!invoice || invoice.status !== "Review Invoice" || !invoice.invoiceDetails) {
      return []
    }

    const discrepancies: Discrepancy[] = []
    const {
      lineItems: poLineItems = [],
      subtotal: poSubtotal = 0,
      shipping: poShipping = 0,
      tax: poTax = 0,
      grandTotal: poGrandTotal = 0,
    } = invoice
    const {
      invoiceLineItems = [],
      invoiceSubtotal = 0,
      invoiceShipping = 0,
      invoiceTax = 0,
      invoiceGrandTotal = 0,
    } = invoice.invoiceDetails

    // Line Item Discrepancies
    poLineItems.forEach((poItem: LineItem) => {
      const invItem = invoiceLineItems.find((invL: InvoiceLineItem) => invL.sku === poItem.sku)
      if (invItem) {
        // Round values for comparison
        const roundedPoPrice = Math.round(poItem.price * 100) / 100
        const roundedInvPrice = Math.round(invItem.price * 100) / 100
        const roundedPoQty = Math.round((poItem.quantity || 0) * 100) / 100
        const roundedInvQty = Math.round((invItem.quantity || 0) * 100) / 100
        
        if (roundedPoPrice !== roundedInvPrice) {
          discrepancies.push({
            id: `li-${poItem.sku}-price`,
            message: `Line Item '${poItem.description}': Invoice Price ${formatCurrency(roundedInvPrice)} is ${formatCurrency(Math.abs(roundedInvPrice - roundedPoPrice))} ${roundedInvPrice > roundedPoPrice ? "more" : "less"} than PO Price ${formatCurrency(roundedPoPrice)}.`,
            poValue: roundedPoPrice,
            invoiceValue: roundedInvPrice,
            type: "lineItemPrice",
          })
        }
        if (roundedPoQty !== roundedInvQty) {
          discrepancies.push({
            id: `li-${poItem.sku}-quantity`,
            message: `Line Item '${poItem.description}': Invoice Quantity ${roundedInvQty} is ${Math.abs(roundedInvQty - roundedPoQty)} ${roundedInvQty > roundedPoQty ? "more" : "less"} than PO Quantity ${roundedPoQty}.`,
            poValue: roundedPoQty,
            invoiceValue: roundedInvQty,
            type: "lineItemQuantity",
          })
        }
        const poExtension = Math.round((roundedPoPrice * roundedPoQty) * 100) / 100
        const invExtension = Math.round((roundedInvPrice * roundedInvQty) * 100) / 100
        if (poExtension !== invExtension) {
          discrepancies.push({
            id: `li-${poItem.sku}-extension`,
            message: `Line Item '${poItem.description}': Invoice Extension ${formatCurrency(invExtension)} is ${formatCurrency(Math.abs(invExtension - poExtension))} ${invExtension > poExtension ? "more" : "less"} than PO Extension ${formatCurrency(poExtension)}.`,
            poValue: poExtension,
            invoiceValue: invExtension,
            type: "lineItemExtension",
          })
        }
      } else {
        // PO item not found on invoice - could be a discrepancy too
      }
    })
    // Could also check for invoice items not on PO

    // Totals Discrepancies - Round all values
    const roundedPoSubtotal = Math.round(poSubtotal * 100) / 100
    const roundedInvSubtotal = Math.round(invoiceSubtotal * 100) / 100
    const roundedPoShipping = Math.round(poShipping * 100) / 100
    const roundedInvShipping = Math.round(invoiceShipping * 100) / 100
    const roundedPoTax = Math.round(poTax * 100) / 100
    const roundedInvTax = Math.round(invoiceTax * 100) / 100
    const roundedPoGrandTotal = Math.round(poGrandTotal * 100) / 100
    const roundedInvGrandTotal = Math.round(invoiceGrandTotal * 100) / 100

    if (roundedPoSubtotal !== roundedInvSubtotal) {
      discrepancies.push({
        id: "subtotal",
        message: `Subtotal: Invoice ${formatCurrency(roundedInvSubtotal)} is ${formatCurrency(Math.abs(roundedInvSubtotal - roundedPoSubtotal))} ${roundedInvSubtotal > roundedPoSubtotal ? "more" : "less"} than PO ${formatCurrency(roundedPoSubtotal)}.`,
        poValue: roundedPoSubtotal,
        invoiceValue: roundedInvSubtotal,
        type: "subtotal",
      })
    }
    if (roundedPoShipping !== roundedInvShipping) {
      discrepancies.push({
        id: "shipping",
        message: `Shipping: Invoice ${formatCurrency(roundedInvShipping)} is ${formatCurrency(Math.abs(roundedInvShipping - roundedPoShipping))} ${roundedInvShipping > roundedPoShipping ? "more" : "less"} than PO ${formatCurrency(roundedPoShipping)}.`,
        poValue: roundedPoShipping,
        invoiceValue: roundedInvShipping,
        type: "shipping",
      })
    }
    if (roundedPoTax !== roundedInvTax) {
      discrepancies.push({
        id: "tax",
        message: `Tax: Invoice ${formatCurrency(roundedInvTax)} is ${formatCurrency(Math.abs(roundedInvTax - roundedPoTax))} ${roundedInvTax > roundedPoTax ? "more" : "less"} than PO ${formatCurrency(roundedPoTax)}.`,
        poValue: roundedPoTax,
        invoiceValue: roundedInvTax,
        type: "tax",
      })
    }
    if (roundedPoGrandTotal !== roundedInvGrandTotal) {
      discrepancies.push({
        id: "grandTotal",
        message: `Grand Total: Invoice ${formatCurrency(roundedInvGrandTotal)} is ${formatCurrency(Math.abs(roundedInvGrandTotal - roundedPoGrandTotal))} ${roundedInvGrandTotal > roundedPoGrandTotal ? "more" : "less"} than PO ${formatCurrency(roundedPoGrandTotal)}.`,
        poValue: roundedPoGrandTotal,
        invoiceValue: roundedInvGrandTotal,
        type: "grandTotal",
      })
    }
    return discrepancies
  }, [invoice])

  const allDiscrepanciesAcknowledged = useMemo(() => {
    if (!invoice || invoice.status !== "Review Invoice") return true // No discrepancies to acknowledge if not in review or no invoice
    return calculatedDiscrepancies.length === 0 || acknowledgedDiscrepancies.size === calculatedDiscrepancies.length
  }, [acknowledgedDiscrepancies, calculatedDiscrepancies, invoice])

  const handleAcknowledgeDiscrepancy = (discrepancyId: string, checked: boolean) => {
    setAcknowledgedDiscrepancies((prev) => {
      const newSet = new Set(prev)
      if (checked) {
        newSet.add(discrepancyId)
      } else {
        newSet.delete(discrepancyId)
      }
      return newSet
    })
  }

  // Show loading state while fetching data
  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="inline-block animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
              <h3 className="text-xl font-semibold mb-2">Loading Invoice</h3>
              <p className="text-gray-600 dark:text-gray-400">Please wait while we load the invoice details...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!invoice) return null

  const {
    id,
    date,
    status,
    totalAmount,
    vendor,
    createdBy,
    notes,
    lineItems,
    company,
    wtn,
    orderNumber,
    orderDate,
    orderStatus,
    orderedBy,
    supplier,
    ledgerType,
    supplierInfo,
    propertyInfo,
    shippingInfo,
    subtotal,
    shipping,
    tax,
    grandTotal,
    buyerNotes,
    orderHistory,
    orderRouting,
    mirn,
  } = invoice

  const formattedDate = formatFriendlyDate(date)

  const handleExportOptions = (mode: "report" | "export") => {
    setExportMode(mode)
    setIsExportModalOpen(true)
  }

  const handleExportData = (format: string) => {
    if (exportMode === "report") setIsLoading(true)
    else setIsExporting(true)
    setIsExportModalOpen(false)
    setTimeout(() => {
      if (exportMode === "report") {
        setIsLoading(false)
        setSuccessMessage(`Report generated in ${format.toUpperCase()} format`)
      } else {
        setIsExporting(false)
        setSuccessMessage(`Data exported in ${format.toUpperCase()} format`)
      }
      const exportData = { ...invoice, exportedAt: new Date().toISOString(), format }
      console.log(`Exported data in ${format} format:`, exportData)
      const element = document.createElement("a")
      const file = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      element.href = URL.createObjectURL(file)
      element.download = `Invoice-${exportMode === "report" ? "Report" : "Export"}-${invoice.id}.${format}`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }, 2000)
  }

  const handlePrintPreview = () => {
    setIsPrintPreviewOpen(true)
    setTimeout(() => {
      window.print()
      setIsPrintPreviewOpen(false)
    }, 500)
  }

  const handleCompleteReview = async () => {
    if (!allDiscrepanciesAcknowledged) {
      setErrorMessage("Please acknowledge all discrepancies before completing the review.")
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/purchase-orders/${invoice.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: "Pending Send",
          person: "Current User",
          comments: "Invoice review completed and approved for sending"
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to complete invoice review')
      }

      const updatedPO = await response.json()

      setInvoice({
        ...invoice,
        status: updatedPO.status || "Pending Send",
        lastUpdated: new Date().toISOString().split("T")[0],
      })

      setSuccessMessage("Invoice review completed. Package ready for sending.")

      router.push(`/completed-packages/${invoice.id}`)
    } catch (error) {
      console.error('Error completing invoice review:', error)
      setErrorMessage("Failed to complete invoice review. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }


  const generateDiscrepancyMessage = () => {
    if (!calculatedDiscrepancies || calculatedDiscrepancies.length === 0) return ""
    
    const vendorName = vendor || invoice?.supplierInfo?.name || 'Vendor'
    const invoiceNumber = invoice?.invoiceDetails?.invoiceNumber || 'N/A'
    const poNumber = invoice?.orderNumber || invoice?.id || 'N/A'
    
    // Header
    let message = `# Invoice Discrepancy Notice\n\n`
    message += `**To:** ${vendorName}  \n`
    message += `**From:** George Williams, Procurement Department  \n`
    message += `**Date:** ${formatFriendlyDate(new Date())}  \n`
    message += `**Invoice Number:** ${invoiceNumber}  \n`
    message += `**Purchase Order Number:** ${poNumber}  \n\n`
    
    message += `---\n\n`
    message += `Dear ${vendorName} Team,\n\n`
    message += `We have completed our review of the referenced invoice and have identified discrepancies between the invoiced amounts and our original Purchase Order. Please review the following details and provide clarification at your earliest convenience.\n\n`
    
    // Group discrepancies by type
    const lineItemDiscrepancies = calculatedDiscrepancies.filter(d => d.type.startsWith('lineItem'))
    const totalDiscrepancies = calculatedDiscrepancies.filter(d => !d.type.startsWith('lineItem'))
    
    // Line Item Discrepancies - Single Consolidated Table
    if (lineItemDiscrepancies.length > 0) {
      message += `## Line Item Discrepancies\n\n`
      
      // Group by item and collect all discrepancy types
      const itemGroups: { [key: string]: any[] } = {}
      lineItemDiscrepancies.forEach(d => {
        const itemMatch = d.message.match(/Line Item '([^']+)'/)
        const itemName = itemMatch ? itemMatch[1] : d.id
        if (!itemGroups[itemName]) {
          itemGroups[itemName] = []
        }
        itemGroups[itemName].push(d)
      })
      
      // Create single consolidated table
      message += `| Item Description | Field | Purchase Order | Invoice | Variance |\n`
      message += `|------------------|-------|----------------|---------|----------|\n`
      
      Object.entries(itemGroups).forEach(([itemName, discrepancies]) => {
        discrepancies.forEach((d, index) => {
          const poValue = d.type === 'lineItemQuantity' || d.type === 'lineItemPrice' ? 
            (typeof d.poValue === 'number' && d.type.includes('Price') ? formatCurrency(d.poValue) : String(d.poValue)) :
            formatCurrency(Number(d.poValue))
          const invValue = d.type === 'lineItemQuantity' || d.type === 'lineItemPrice' ? 
            (typeof d.invoiceValue === 'number' && d.type.includes('Price') ? formatCurrency(d.invoiceValue) : String(d.invoiceValue)) :
            formatCurrency(Number(d.invoiceValue))
          
          let fieldName = ''
          let difference = ''
          
          if (d.type === 'lineItemQuantity') {
            fieldName = 'Quantity'
            difference = `${Number(d.invoiceValue) - Number(d.poValue)} units`
          } else if (d.type === 'lineItemPrice') {
            fieldName = 'Unit Price'
            difference = formatCurrency(Number(d.invoiceValue) - Number(d.poValue))
          } else if (d.type === 'lineItemExtension') {
            fieldName = 'Extended Amount'
            difference = formatCurrency(Number(d.invoiceValue) - Number(d.poValue))
          }
          
          // Only show item name in first row for this item
          const displayItemName = index === 0 ? itemName : ''
          message += `| ${displayItemName} | ${fieldName} | ${poValue} | ${invValue} | ${difference} |\n`
        })
      })
      message += `\n`
    }
    
    // Total Discrepancies
    if (totalDiscrepancies.length > 0) {
      message += `## Summary Totals Discrepancies\n\n`
      message += `| Category | Purchase Order | Invoice | Variance |\n`
      message += `|----------|----------------|---------|----------|\n`
      
      totalDiscrepancies.forEach(d => {
        let categoryName = ''
        if (d.type === 'subtotal') categoryName = 'Subtotal'
        else if (d.type === 'shipping') categoryName = 'Shipping & Handling'
        else if (d.type === 'tax') categoryName = 'Tax'
        else if (d.type === 'grandTotal') categoryName = '**Grand Total**'
        
        const poValue = formatCurrency(Number(d.poValue))
        const invValue = formatCurrency(Number(d.invoiceValue))
        const difference = formatCurrency(Number(d.invoiceValue) - Number(d.poValue))
        
        message += `| ${categoryName} | ${poValue} | ${invValue} | ${difference} |\n`
      })
      message += `\n`
    }
    
    // Summary and Action Request
    message += `## Resolution Required\n\n`
    message += `To facilitate prompt payment processing, please provide clarification regarding the following:\n\n`
    message += `1. **Partial Shipment:** Are the reduced quantities due to a partial shipment with remaining items to be delivered separately?\n`
    message += `2. **Corrected Invoice:** Should we expect a revised invoice reflecting the correct quantities and amounts as per the original Purchase Order?\n`
    message += `3. **Shipping Status:** Are there any delays or issues affecting the complete fulfillment of this order?\n\n`
    
    
    message += `---\n\n`
    message += `**Best regards,**\n\n`
    message += `**George Williams**  \n`
    message += `Procurement Department  \n`
    message += `CLK Multifamily Management  \n`
    message += `Phone: (555) 123-4567  \n`
    message += `Email: george.williams@clkmultifamily.com\n\n`
    
    message += `> Please reply with your clarification to expedite payment processing.`
    
    return message
  }

  const handleRequestClarification = () => {
    setClarificationComment(generateDiscrepancyMessage())
    setIsClarificationModalOpen(true)
    setClarificationError("")
  }

  const handleClarificationClose = () => {
    setIsClarificationModalOpen(false)
    setClarificationComment("")
    setClarificationError("")
  }

  const handleClarificationSend = async (comment: string) => {
    if (!comment.trim()) {
      setClarificationError("Please provide a comment for the vendor.")
      return
    }

    setIsClarificationLoading(true)
    setClarificationError("")
    
    try {
      const response = await fetch(`/api/purchase-orders/${invoice.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          invoiceDetails:{},
          status: "Waiting",
          person: "System",
          comments: "Clarification requested: for missing items"
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to request clarification')
      }

      const updatedPO = await response.json()

      setInvoice({
        ...invoice,
        status: updatedPO.status || "Clarification Requested",
        lastUpdated: new Date().toISOString().split("T")[0],
        notes: invoice.notes
          ? `${invoice.notes}\n\nClarification requested: ${comment}`
          : `Clarification requested: ${comment}`,
      })

      setIsClarificationLoading(false)
      setIsClarificationModalOpen(false)
      setClarificationComment("")
      setSuccessMessage("Clarification request sent to vendor.")

    } catch (error) {
      console.error('Error requesting clarification:', error)
      setClarificationError("Failed to send clarification request. Please try again.")
      setIsClarificationLoading(false)
    }
  }

  const handleCloseReview = () => {
    setIsReviewOpen(false)
    setReviewComment("")
  }
  const handleSubmitReview = async () => {
    setIsSubmitting(true)
    // TODO: Replace with real API call
    setTimeout(() => {
      setIsSubmitting(false)
      setIsReviewOpen(false)
      setReviewComment("")
      // Optionally show a toast/notification
      alert("Review sent to vendor!")
    }, 1000)
  }

  // Show loading state while fetching data
  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          {/* Back Navigation */}
          <div className="mb-6">
            <Link
              href="/invoices"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Invoices
            </Link>
          </div>
          
          {/* Loading State */}
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="inline-block animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
              <h3 className="text-xl font-semibold mb-2">Loading Invoice</h3>
              <p className="text-gray-600 dark:text-gray-400">Please wait while we fetch the invoice details...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show error state if invoice not found or failed to load
  if (!invoice && !isPageLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          {/* Back Navigation */}
          <div className="mb-6">
            <Link
              href="/invoices"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Invoices
            </Link>
          </div>
          
          {/* Error State */}
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="bg-red-100 dark:bg-red-900/20 rounded-full p-3 mx-auto mb-4 w-16 h-16 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Invoice Not Found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The invoice with ID "{invoiceId}" could not be found.
              </p>
              <Button onClick={() => router.push("/invoices")} variant="outline">
                Return to Invoices
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Back Navigation */}
        <div className="mb-6">
          <Link
            href="/invoices"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Invoices
          </Link>
        </div>

        {/* Success/Error Messages */}
        <AnimatePresence>
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div className="bg-green-100 rounded-full p-1 mt-0.5">
                <Check className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-green-800">Success</h3>
                <p className="text-green-700 text-sm mt-1">{successMessage}</p>
              </div>
              <button className="ml-auto text-green-700 hover:text-green-900" onClick={() => setSuccessMessage(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div className="bg-red-100 rounded-full p-1 mt-0.5">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-medium text-red-800">Error</h3>
                <p className="text-red-700 text-sm mt-1">{errorMessage}</p>
              </div>
              <button className="ml-auto text-red-700 hover:text-red-900" onClick={() => setErrorMessage(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold">
                {invoice.id}
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{invoice.id} - {invoice.invoiceDetails?.invoiceNumber || 'No Invoice Number'}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => setIsActionsMenuOpen(!isActionsMenuOpen)}
              >
                <MoreHorizontal className="h-4 w-4" />
                Actions
              </Button>

              {isActionsMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-background border dark:border-none border-gray-200 rounded-md shadow-lg z-10">
                  <div className="py-1">
                    <button
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center"
                      onClick={() => {
                        setIsActionsMenuOpen(false)
                        handleExportOptions("report")
                      }}
                    >
                      <FileText className="h-4 w-4 mr-2 text-gray-500" />
                      Generate Report
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      onClick={() => {
                        setIsActionsMenuOpen(false)
                      }}
                    >
                      <Archive className="h-4 w-4 mr-2 text-gray-500" />
                      Archive
                    </button>
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={() => handleExportOptions("export")}
              disabled={isExporting}
            >
              <Download className="h-4 w-4" />
              {isExporting ? "Exporting..." : "Export"}
            </Button>
            <Button variant="outline" className="flex items-center gap-2" onClick={handlePrintPreview}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Invoice Details */}
          <div className="lg:col-span-2">
            {/* Tabs Section */}
            <Tabs defaultValue="purchase-order" className="w-full mt-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="purchase-order">
                  <FilePenLine className={`h-4 w-4 ${!isMobile ? 'mr-2' : ''} text-gray-600 dark:text-gray-400`} />
                  {!isMobile && "Purchase Order"}
                </TabsTrigger>
                <TabsTrigger value="invoice">
                  <ReceiptText className={`h-4 w-4 ${!isMobile ? 'mr-2' : ''} text-gray-600 dark:text-gray-400`} />
                  {!isMobile && "Invoice"}
                </TabsTrigger>
                <TabsTrigger value="rog">
                  <Truck className={`h-4 w-4 ${!isMobile ? 'mr-2' : ''} text-gray-600 dark:text-gray-400`} />
                  {!isMobile && "Receipt of Goods"}
                </TabsTrigger>
              </TabsList>

              {/* Purchase Order Tab */}
              <TabsContent value="purchase-order" className="mt-4">
                <div className="space-y-6">
                  {/* Line Items Table */}
                  <div className="overflow-x-scroll border rounded-md max-w-full">
                    <table className="w-full text-sm">
                      <thead className="bg-background">
                        <tr>
                          <th className="p-2 text-left font-medium text-gray-600 dark:text-gray-400">Description</th>
                          <th className="p-2 text-center font-medium text-gray-600 dark:text-gray-400">Quantity</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Price</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Extended</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(invoice.invoiceDetails?.invoiceLineItems || []).map((item: any) => (
                          <tr key={item.id} className="border-b last:border-b-0 hover:bg-background">
                            <td className="p-2">{item.description}</td>
                            <td className="p-2 text-center">{item.quantity}</td>
                            <td className="p-2 text-right">{formatCurrency(item.price)}</td>
                            <td className="p-2 text-right">{formatCurrency(item.ext)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-background">
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Subtotal:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.subtotal || 0)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Shipping:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.shipping || 0)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Tax:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.tax || 0)}</td>
                        </tr>
                        <tr className="border-t">
                          <td colSpan={3} className="p-2 text-right font-bold">Grand Total:</td>
                          <td className="p-2 text-right font-bold">{formatCurrency(invoice.grandTotal || 0)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Address Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-background rounded-md border">
                      <h3 className="text-lg font-medium mb-3 text-gray-700">Property Information</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Address:</span> {invoice.propertyInfo.address}</p>
                        <p><span className="font-medium">City:</span> {invoice.propertyInfo.city}</p>
                        <p><span className="font-medium">State:</span> {invoice.propertyInfo.state}</p>
                        <p><span className="font-medium">ZIP:</span> {invoice.propertyInfo.zip}</p>
                        <p><span className="font-medium">Phone:</span> {invoice.propertyInfo.phone}</p>
                        <p><span className="font-medium">Fax:</span> {invoice.propertyInfo.fax}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-background rounded-md border">
                      <h3 className="text-lg font-medium mb-3 text-gray-700">Shipping Information</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Address:</span> {invoice.shippingInfo.address}</p>
                        <p><span className="font-medium">City:</span> {invoice.shippingInfo.city}</p>
                        <p><span className="font-medium">State:</span> {invoice.shippingInfo.state}</p>
                        <p><span className="font-medium">ZIP:</span> {invoice.shippingInfo.zip}</p>
                        <p><span className="font-medium">Phone:</span> {invoice.shippingInfo.phone}</p>
                        <p><span className="font-medium">Fax:</span> {invoice.shippingInfo.fax}</p>
                      </div>
                    </div>
                  </div>

                  {/* PO Details */}
                  <div className="p-4 bg-background rounded-md border">
                    <h3 className="text-lg font-medium mb-3 text-gray-700">Purchase Order Details</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">PO Number:</p>
                        <p className="font-medium">{invoice.orderNumber}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">PO Date:</p>
                        <p className="font-medium">{formatFriendlyDate(invoice.date)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Vendor:</p>
                        <p className="font-medium">{invoice.supplierInfo.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Status:</p>
                        <p className="font-medium">{status}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Invoice Tab */}
              <TabsContent value="invoice" className="mt-4">
                <div className="space-y-6">
                  {/* Invoice Line Items Table */}
                  <div className="overflow-x-scroll border rounded-md max-w-full">
                    <table className="w-full text-sm">
                      <thead className="bg-background">
                        <tr>
                          <th className="p-2 text-left font-medium text-gray-600 dark:text-gray-400">Description</th>
                          <th className="p-2 text-center font-medium text-gray-600 dark:text-gray-400">Quantity</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Price</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Extended</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(invoice.invoiceDetails?.invoiceLineItems || []).map((item: any) => (
                          <tr key={item.id} className="border-b last:border-b-0 hover:bg-background">
                            <td className="p-2">{item.description}</td>
                            <td className="p-2 text-center">{item.quantity}</td>
                            <td className="p-2 text-right">{formatCurrency(item.price)}</td>
                            <td className="p-2 text-right">{formatCurrency(item.ext)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-background">
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Subtotal:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.invoiceDetails.invoiceSubtotal || 0)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Shipping:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.invoiceDetails.invoiceShipping || 0)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="p-2 text-right font-medium">Tax:</td>
                          <td className="p-2 text-right font-medium">{formatCurrency(invoice.invoiceDetails.invoiceTax || 0)}</td>
                        </tr>
                        <tr className="border-t">
                          <td colSpan={3} className="p-2 text-right font-bold">Grand Total:</td>
                          <td className="p-2 text-right font-bold">{formatCurrency(invoice.invoiceDetails.invoiceGrandTotal || 0)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Invoice Details Header */}
                  {invoice.invoiceDetails && (
                    <div className="p-4 bg-teal-50 dark:bg-background rounded-md border border-teal-200 dark:border-gray-600">
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Invoice #:{" "}
                            <span className="font-medium text-gray-800 dark:text-white">
                              {invoice.invoiceDetails.invoiceNumber || 'N/A'}
                            </span>
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Invoice Date:{" "}
                            <span className="font-medium text-gray-800 dark:text-white">
                              {invoice.invoiceDetails.invoiceDate
                                ? formatFriendlyDate(invoice.invoiceDetails.invoiceDate)
                                : 'N/A'
                              }
                            </span>
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            MIRN:{" "}
                            <span className="font-medium text-gray-800 dark:text-white">
                              {invoice.invoiceDetails.mirn || invoice.mirn || 'N/A'}
                            </span>
                          </p>
                        </div>
                        {invoice.invoiceDetails.fileUrl && (
                          <a
                            href={invoice.invoiceDetails.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline text-sm"
                          >
                            <FileText size={16} />
                            View Full Invoice Document
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Invoice PDF Preview */}
                  {invoice.invoiceDetails?.fileUrl && (
                    <div className="p-4 border border-dashed border-gray-300 rounded-md bg-background">
                      <embed
                        src={invoice.invoiceDetails.fileUrl}
                        type="application/pdf"
                        width="100%"
                        height="500px"
                        className="rounded-md shadow"
                        title={`invoice-${invoice.invoiceDetails.invoiceNumber}`}
                      />
                      <p className="text-xs text-gray-400 mt-2">
                        If the PDF does not display,{" "}
                        <a
                          href={invoice.invoiceDetails.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          click here to download
                        </a>
                        .
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* ROG Comparison Tab */}
              <TabsContent value="rog" className="mt-4">
                <div className="space-y-6">
                  {/* Line Items Comparison Table */}
                  <div className="overflow-x-scroll border rounded-md max-w-full">
                    <table className="w-full text-sm">
                      <thead className="bg-background">
                        <tr>
                          <th className="p-2 text-left font-medium text-gray-600 dark:text-gray-400 ">Description</th>
                          <th className="p-2 text-center font-medium text-gray-600 dark:text-gray-400">PO Qty</th>
                          <th className="p-2 text-center font-medium text-gray-600 dark:text-gray-400">Inv Qty</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">PO Price</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Inv Price</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">PO Ext.</th>
                          <th className="p-2 text-right font-medium text-gray-600 dark:text-gray-400">Inv Ext.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(invoice.lineItems || []).map((poItem: any) => {
                          const invItem = (invoice.invoiceDetails?.invoiceLineItems || []).find(
                            (i: any) => i.sku === poItem.sku,
                          )
                          const poExt = poItem.quantity * poItem.price
                          const invExt = invItem ? invItem.quantity ? invItem.quantity * invItem.price : 0 : 0
                          const qtyDiff = invItem && invItem.quantity !== poItem.quantity
                          const priceDiff = invItem && invItem.price !== poItem.price
                          const extDiff = invItem && invExt !== poExt

                          const qtyHigher = invItem && invItem.quantity > poItem.quantity
                          const priceHigher = invItem && invItem.price > poItem.price
                          const extHigher = invItem && invExt > poExt

                          return (
                            <tr key={`comp-${poItem.id}`} className="border-b last:border-b-0 hover:bg-background">
                              <td className="p-2">{poItem.description}</td>
                              <td className="p-2 text-center">{poItem.quantity}</td>
                              <td className={`p-2 text-center ${qtyDiff && "font-bold text-orange-600"}`}>
                                {invItem ? invItem.quantity : "-"}
                              </td>
                              <td className="p-2 text-right">{formatCurrency(poItem.price)}</td>
                              <td className={`p-2 text-right ${priceDiff && "font-bold text-orange-600"}`}>
                                {invItem ? formatCurrency(invItem.price) : "-"}
                              </td>
                              <td className="p-2 text-right">{formatCurrency(poExt)}</td>
                              <td className={`p-2 text-right ${extDiff && "font-bold text-orange-600"}`}>
                                {invItem ? formatCurrency(invExt) : "-"}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals Comparison */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-4 border rounded-md bg-background text-sm">
                    <div>
                      <span className="font-medium">Subtotal:</span>
                    </div>
                    <div className="text-right">PO: {formatCurrency(invoice.subtotal || 0)}</div>
                    <div></div>
                    <div
                      className={`text-right ${invoice.subtotal !== (invoice.invoiceDetails?.invoiceSubtotal || 0)
                        ? (invoice.invoiceDetails?.invoiceSubtotal || 0) < (invoice.subtotal || 0)
                          ? "text-green-600"
                          : "text-orange-600"
                        : ""
                      }`}
                    >
                      Invoice: {formatCurrency(invoice.invoiceDetails?.invoiceSubtotal || 0)}
                    </div>

                    <div>
                      <span className="font-medium">Shipping:</span>
                    </div>
                    <div className="text-right">PO: {formatCurrency(invoice.shipping || 0)}</div>
                    <div></div>
                    <div
                      className={`text-right ${invoice.shipping !== (invoice.invoiceDetails?.invoiceShipping || 0)
                        ? (invoice.invoiceDetails?.invoiceShipping || 0) < (invoice.shipping || 0)
                          ? "text-green-600"
                          : "text-orange-600"
                        : ""
                      }`}
                    >
                      Invoice: {formatCurrency(invoice.invoiceDetails?.invoiceShipping || 0)}
                    </div>

                    <div>
                      <span className="font-medium">Tax:</span>
                    </div>
                    <div className="text-right">PO: {formatCurrency(invoice.tax || 0)}</div>
                    <div></div>
                    <div
                      className={`text-right ${invoice.tax !== (invoice.invoiceDetails?.invoiceTax || 0)
                        ? (invoice.invoiceDetails?.invoiceTax || 0) < (invoice.tax || 0)
                          ? "text-green-600"
                          : "text-orange-600"
                        : ""
                      }`}
                    >
                      Invoice: {formatCurrency(invoice.invoiceDetails?.invoiceTax || 0)}
                    </div>

                    <div className="border-t pt-2 mt-2">
                      <span className="font-bold">Grand Total:</span>
                    </div>
                    <div className="text-right border-t pt-2 mt-2 font-bold">
                      PO: {formatCurrency(invoice.grandTotal || 0)}
                    </div>
                    <div className="border-t pt-2 mt-2"></div>
                    <div
                      className={`text-right border-t pt-2 mt-2 font-bold ${invoice.grandTotal !== (invoice.invoiceDetails?.invoiceGrandTotal || 0)
                        ? (invoice.invoiceDetails?.invoiceGrandTotal || 0) < (invoice.grandTotal || 0)
                          ? "text-green-600"
                          : "text-orange-600"
                        : ""
                      }`}
                    >
                      Invoice: {formatCurrency(invoice.invoiceDetails?.invoiceGrandTotal || 0)}
                    </div>
                  </div>

                  {/* Discrepancy Acknowledgement */}
                  {calculatedDiscrepancies.length > 0 && (
                    <div className="p-4 border border-orange-300 bg-background rounded-md dark:border-red-700">
                      <h3 className="text-md font-semibold text-orange-700 mb-3">Acknowledge Discrepancies:</h3>
                      <div className="space-y-2">
                        {calculatedDiscrepancies.map((disc) => (
                          <div key={disc.id} className="flex items-center">
                            <Checkbox
                              id={`disc-${disc.id}`}
                              checked={acknowledgedDiscrepancies.has(disc.id)}
                              onCheckedChange={(checked) => handleAcknowledgeDiscrepancy(disc.id, !!checked)}
                              className="mr-2  border-gray-300 dark:border-white dark:checked:text-white"

                            />
                            <label htmlFor={`disc-${disc.id}`} className="text-sm text-gray-700 dark:text-gray-300">
                              {disc.message}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {/* {!isMobile && (
                    <div className="flex justify-end gap-3">
                      {calculatedDiscrepancies.length > 0 && <Button
                        className="justify-start bg-background text-orange-600 border-orange-600 hover:bg-orange-50 dark:text-white dark:bg-red-700 dark:hover:bg-red-800"
                        onClick={handleRequestClarification}
                        title="Acknowledge Discrepancies"
                        disabled={isLoading}
                      >
                        <MessageSquareWarning className="h-4 w-4 mr-2" />
                        Request Clarification from Vendor
                      </Button>}
                      <Button
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                        onClick={handleCompleteReview}
                        disabled={isLoading || !allDiscrepanciesAcknowledged}
                        title={
                          !allDiscrepanciesAcknowledged
                            ? "Please acknowledge all discrepancies"
                            : "Complete ROG"
                        }
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Complete ROG
                      </Button>
                    </div>
                  )} */}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Actions and Timeline */}
          <div>
            {/* Actions Card */}
            {/* <div className="bg-background rounded-lg border border-gray-200 dark:border-none p-5 mb-6">
              <h2 className="text-lg font-medium mb-4">Actions</h2>

              <div className="space-y-3">
                {
                  status === "Review Invoice"  && (
                    <>
                    {calculatedDiscrepancies.length > 0 && (
                      <Button
                        className="w-full justify-start bg-background bg-opacity-50 dark:text-destructive text-orange-600 border-orange-600 hover:bg-orange-50 dark:text-white dark:bg-red-700 dark:hover:bg-red-800"
                        onClick={handleRequestClarification}
                        title="Acknowledge Discrepancies"
                        disabled={isLoading}
                      >
                        <MessageSquareWarning className="h-4 w-4 mr-2" />
                        Request Clarification from Vendor
                      </Button>
                    )}
                      <Button
                        className="w-full justify-start bg-teal-600 hover:bg-teal-700 text-white"
                        onClick={handleCompleteReview}
                        title="Acknowledge Discrepancies"
                        disabled={isLoading || !allDiscrepanciesAcknowledged}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" /> Complete ROG
                      </Button>
                    </>
                  )
                }
              </div>
            </div> */}

            <Card className="bg-green-50 dark:bg-green-950/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <Badge className="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400">
                    {savingsPercentage}% OFF
                  <span className="font-medium">You Saved</span>
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(subtotal * (savingsPercentage/100))}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  on this purchase order
                </p>
              </CardContent>
            </Card>

            {/* Order Routing Card */}
            {/* <div className="bg-background rounded-lg border border-gray-200 dark:border-none p-5 mb-6">
              <h2 className="text-lg font-medium mb-4">Order Routing</h2>
              <div className="space-y-3">
                <div className="bg-background p-3 rounded-md border border-blue-500 dark:border-blue-600">
                  <h3 className="font-medium text-blue-800 dark:text-blue-400 mb-1">Current Event</h3>
                  <p className="text-sm text-blue-700 dark:text-blue-400">{orderRouting?.currentEvent || "N/A"}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Person</h3>
                  <p className="text-sm">{orderRouting?.person || "N/A"}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comment</h3>
                  <p className="text-sm italic">{orderRouting?.comment || "No comments"}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</h3>
                  <p className="text-sm">{orderRouting?.deadline || "N/A"}</p>
                </div>
              </div>
            </div> */}

            {/* Order History Card */}
            {/* <div className="bg-background rounded-lg border border-gray-200 dark:border-none p-5">
              <h2 className="text-lg font-medium mb-4">Order History</h2>
              <div className="space-y-4">
                {orderHistory?.map((event: any, index: number) => (
                  <div key={index} className="relative pl-6 pb-4 border-l border-gray-200 dark:border-gray-600 last:pb-0 last:border-0">
                    <div className="absolute left-0 top-0 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-500"></div>
                    <div className="text-sm font-medium">{event.event}</div>
                    <div className="text-xs text-gray-500">
                      {formatFriendlyDate(event.date)} by {event.person}
                    </div>
                  </div>
                ))}
                {!orderHistory?.length && <div className="text-sm text-gray-500 italic">No history available</div>}
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Modals (Export) */}
      <ExportOptionsModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        purchaseOrder={invoice}
        mode={exportMode}
        onExport={handleExportData}
      />
      {isGeneratingReport && (
        /* Generating Report Overlay */ <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 text-center">
              <div className="inline-block animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
              <h3 className="text-xl font-semibold mb-2">Generating Report</h3>
              <p className="text-gray-600 dark:text-gray-400">Please wait while we generate your report...</p>
              <div className="mt-4 text-sm text-gray-500">This may take a few moments</div>
            </div>
          </div>
        </div>
      )}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Back to Vendor</DialogTitle>
          </DialogHeader>
          <Textarea
            value={reviewComment}
            onChange={e => setReviewComment(e.target.value)}
            placeholder="Enter your comments for the vendor..."
            rows={5}
            className="mt-2"
          />
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseReview} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview} disabled={isSubmitting || !reviewComment.trim()}>
              {isSubmitting ? "Sending..." : "Send Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ClarificationModal
        isOpen={isClarificationModalOpen}
        onClose={handleClarificationClose}
        onSend={handleClarificationSend}
        initialComment={clarificationComment}
        isLoading={isClarificationLoading}
        error={clarificationError}
        invoice={invoice}
        discrepancies={calculatedDiscrepancies}
      />
    </div>
  )
}


export default function InvoiceDetailPage() {
  return (
    <SavingsProvider>
      <InvoiceDetailDashboard />
    </SavingsProvider>
  )
}