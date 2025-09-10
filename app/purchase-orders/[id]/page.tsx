"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import {
  ChevronLeft,
  Download,
  Printer,
  Edit,
  Trash2,
  Plus,
  Check,
  X,
  AlertCircle,
  Send,
  Pencil,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PropertyLinkModal } from "@/components/purchase-order/property-link-modal"
import { AnimatePresence } from "framer-motion"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ExportOptionsModal } from "@/components/purchase-order/export-options-modal"
import propertiesData from "@/data/properties.json"
import { useSavings, SavingsProvider } from "@/hooks/use-savings"
import { LineItem, PurchaseOrder, Property } from "@/types"
import { toast } from "sonner"
import { LineItemForm } from "@/components/purchase-order/line-item-form"
import { useAuth } from "@/hooks/use-auth"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { getStatusColor } from "@/utils/get-status-color"
import { formatFriendlyDate, formatFriendlyDateOnly } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import glcodes from "@/data/glcodes.json"


function PurchaseOrderEnterprise() {
  const router = useRouter()
  const params = useParams()
  const poId = params?.id as string;
  const { user } = useAuth()


  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isSendModalOpen, setIsSendModalOpen] = useState(false)
  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false)
  const [reopenComments, setReopenComments] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [rejectReason, setRejectReason] = useState("")
  const [purchaseOrder, setPurchaseOrder] = useState<any>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editedPO, setEditedPO] = useState<any>(null)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [exportMode, setExportMode] = useState<"report" | "export">("export")
  const [isLineItemFormOpen, setIsLineItemFormOpen] = useState(false)
  const [selectedLineItem, setSelectedLineItem] = useState<LineItem | undefined>(undefined)
  const [budgetsApi, setBudgetsApi] = useState<any[] | null>(null)
  const [budgetsApiError, setBudgetsApiError] = useState<string | null>(null)
  const [budgetView, setBudgetView] = useState<'monthly' | 'ytd'>('monthly')
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false)
  const [workProperties] = useState<Property[]>(propertiesData.properties.map(prop => ({
    id: prop.id,
    name: prop.name,
    location: prop.location,
    units: prop.units === null ? undefined : prop.units
  })))


  const [formErrors, setFormErrors] = useState<{
    deliveryDate?: string;
    shippingAddress?: string;
    billingAddress?: string;
    paymentTerms?: string;
    shippingMethod?: string;
    lineItems?: string | { [key: string]: { glCode?: string; unitNumber?: string } };
    company?: string;
    propertyInfo?: string;
    shippingInfo?: string;
    supplierInfo?: string;
  }>({})
  const { savingsPercentage } = useSavings()

  // Find the purchase order by ID
  useEffect(() => {
    if (!poId) return

    const fetchPurchaseOrder = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/purchase-orders/${poId}`)

        if (!response.ok) {
          throw new Error('Purchase order not found')
        }

        const po = await response.json()

        if (po) {
          console.log("✅ Purchase Order loaded:", {
            urlParam: poId,
            actualId: po.id,
            orderNumber: po.orderNumber,
            status: po.status
          })

          // Only redirect if the PO is an invoice
          const invoiceStatuses = ["Review Invoice", "Completed"]
          if (invoiceStatuses.includes(po.status)) {
            router.replace(`/invoices/${po.id}`)
          } else {
            setPurchaseOrder(po)
            setEditedPO(po)
          }
        } else {
          setErrorMessage("Purchase order not found")
        }
      } catch (error) {
        console.error('Error loading purchase order:', error)
        setErrorMessage("Error loading purchase order")
      } finally {
        setIsLoading(false)
      }
    }

    fetchPurchaseOrder()
  }, [poId, router])

  // const { user } = useAuth()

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

  // Fetch budgets from API for the property's id
  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        setBudgetsApiError(null)
        setBudgetsApi(null)
        // Need a property id; fall back to params or PO property info if available
        const propId = purchaseOrder?.propertyId || params?.id
        if (!propId) return
        const res = await fetch(`/api/organization/properties/${propId}/budgets`)
        if (!res.ok) {
          setBudgetsApiError('Failed to load budgets')
          return
        }
        const data = await res.json()
        setBudgetsApi(Array.isArray(data) ? data : [])
      } catch (e) {
        setBudgetsApiError('Failed to load budgets')
      }
    }
    fetchBudgets()
  }, [purchaseOrder?.propertyId, params?.id])

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading purchase order...</p>
        </div>
      </div>
    )
  }

  if (!purchaseOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Purchase Order Not Found</h2>
          <p className="mt-2 text-gray-600">{errorMessage || "The purchase order you're looking for doesn't exist."}</p>
          <Link href="/purchase-orders" className="mt-4 inline-flex items-center text-primary hover:text-blue-800">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Purchase Orders
          </Link>
        </div>
      </div>
    )
  }

  const {
    id,
    orderNumber,
    date,
    status,
    totalAmount,
    vendor,
    propertyName,
    createdBy,
    notes,
    lineItems: poLineItems,
    company,
    wtn,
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
  } = purchaseOrder

  const formattedDate = formatFriendlyDate(date)


  const handleProjectLinked = (poId: string, projectId: string, propertyName: string) => {
    const selectedProperty = workProperties.find(p => p.id === projectId)
    if (!selectedProperty) return

    const updatedPO = {
      ...purchaseOrder,
      propertyId: projectId,
      propertyName: propertyName,
      propertyInfo: {
        address: selectedProperty.address || "",
        city: selectedProperty.city || "",
        state: selectedProperty.state || "",
        zip: selectedProperty.zip || "",
        phone: selectedProperty.phone || "",
        fax: selectedProperty.fax || ""
      }
    }

    setPurchaseOrder(updatedPO)
    if (editedPO) {
      setEditedPO(updatedPO)
    }
    setIsLinkModalOpen(false)
    setSuccessMessage(`Successfully linked to ${propertyName}`)
  }

  const handleSave = async () => {
    if (!editedPO) {
      console.log("❌ No edited PO data available")
      return
    }

    const actualId = purchaseOrder?.id || poId
    console.log("💾 Starting save operation:", {
      urlParam: poId,
      actualId: actualId,
      orderNumber: purchaseOrder?.orderNumber
    })
    console.log("📝 Edited PO data:", {
      hasLineItems: !!editedPO.lineItems,
      lineItemsCount: editedPO.lineItems?.length || 0,
      status: editedPO.status || editedPO.orderStatus,
      company: editedPO.company
    })

    // Clear previous errors
    setFormErrors({})
    setErrorMessage("")

    // Validate form
    console.log("🔍 Validating form...")
    const errors = validateForm(editedPO)
    if (Object.keys(errors).length > 0) {
      console.log("❌ Validation errors found:", errors)
      setFormErrors(errors)
      // Scroll to the first error
      const firstError = document.querySelector('.border-red-500')
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      return
    }

    console.log("✅ Validation passed, sending update request...")

    try {
      // Update the purchase order using the actual database ID
      console.log("📡 Making API call to:", `/api/purchase-orders/${actualId}`)

      const response = await fetch(`/api/purchase-orders/${actualId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editedPO),
      })

      console.log("📡 API Response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error("❌ API Error response:", errorData)
        throw new Error(errorData.error || "Failed to update purchase order")
      }

      const result = await response.json()
      console.log("✅ Save successful, result:", {
        hasResult: !!result,
        hasPurchaseOrder: !!(result.purchaseOrder || result),
        message: result.message
      })

      // Update local state with the returned purchase order
      const updatedPO = result.purchaseOrder || result
      setPurchaseOrder(updatedPO)
      setEditedPO(updatedPO)
      setIsEditMode(false)
      setFormErrors({})
      setSuccessMessage("Purchase order updated successfully")
      console.log("✅ Local state updated successfully")
    } catch (error) {
      console.error("❌ Error updating purchase order:", error)
      setErrorMessage(error instanceof Error ? error.message : "Failed to update purchase order")
    }
  }

  const handleDelete = async () => {
    setIsLoading(true)
    console.log("🗑️ Starting delete process for PO ID:", id)
    try {
      const response = await fetch(`/api/purchase-orders/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deletedBy: orderedBy || createdBy || "Current User"
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to delete purchase order')
      }

      setIsDeleteModalOpen(false)
      setSuccessMessage("Purchase order deleted successfully")

      // Redirect to purchase orders list after a short delay
      setTimeout(() => {
        router.push("/purchase-orders")
      }, 1500)
    } catch (error) {
      console.error('Error deleting purchase order:', error)
      setErrorMessage("Failed to delete purchase order")
    } finally {
      setIsLoading(false)
    }
  }



  const handleSaveEdit = async () => {
    console.log("🔄 handleSaveEdit called, delegating to handleSave...")
    await handleSave()
  }

  const handleAddItem = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/purchase-orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: "Editing",
          person: user?.username || "System"
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to set purchase order to Editing state');
      }

      // Redirect to marketplace on success
      router.push('/marketplace');

    } catch (error) {
      console.error('Error setting PO to editing state:', error);
      toast.error(error instanceof Error ? error.message : "Could not navigate to marketplace.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportOptions = (mode: "report" | "export") => {
    setExportMode(mode)
    setIsExportModalOpen(true)
  }

  const handleExportData = (format: string) => {
    if (exportMode === "report")
      setIsLoading(true) // Use isLoading for report generation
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
      const exportData = { ...purchaseOrder, exportedAt: new Date().toISOString(), format }
      console.log(`Exported data in ${format} format:`, exportData)
      const element = document.createElement("a")
      const file = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      element.href = URL.createObjectURL(file)
      element.download = `PO-${exportMode === "report" ? "Report" : "Export"}-${purchaseOrder.id}.${format}`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }, 2000)
  }

  const handleEditLineItem = (item: LineItem) => {
    // Make sure we're in edit mode
    if (!isEditMode) {
      setIsEditMode(true)
    }

    // Clear form errors when opening line item modal
    console.log("🧹 Clearing form errors as line item modal is opened")
    setFormErrors({})

    // Set the selected line item with all its properties
    setSelectedLineItem({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity),
      non_taxable: Boolean(item.non_taxable)
    })

    // Open the form
    setIsLineItemFormOpen(true)
  }

  const handleSaveLineItem = async (updatedItem: LineItem) => {
    if (!updatedItem.glcode || !updatedItem.glDescription) {
      toast.error("GL Code and Description are required")
      return
    }

    setEditedPO((prev: PurchaseOrder) => ({
      ...prev,
      lineItems: prev.lineItems.map((item: LineItem) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
      lastUpdated: new Date().toISOString()
    }))

    setIsLineItemFormOpen(false)
    setSelectedLineItem(undefined)
    setSuccessMessage("Line item updated successfully")

    try {
      console.log("📝 Updating line item for PO ID:", id, "Line item ID:", updatedItem.id)
      const response = await fetch(`/api/purchase-orders/${id}/line-items/${updatedItem.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedItem),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update line item')
      }

      const savedItem = await response.json()

      setEditedPO((prev: PurchaseOrder) => ({
        ...prev,
        lineItems: prev.lineItems.map((item: LineItem) =>
          item.id === updatedItem.id ? savedItem : item
        )
      }))

      toast.success('GL code updated successfully')
    } catch (error) {
      console.error('Error updating GL code:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update GL code')
    }
  }

  const handleDeleteLineItem = (id: string) => {
    if (editedPO) {
      const updatedLineItems = editedPO.lineItems.filter((li: LineItem) => li.id !== id)
      setEditedPO({ ...editedPO, lineItems: updatedLineItems })
      setSuccessMessage("Line item removed")
    }
  }

  const handlePrintPreview = () => {
    setIsPrintPreviewOpen(true)
    setTimeout(() => {
      window.print()
      setIsPrintPreviewOpen(false)
    }, 500)
  }


  const validateForm = (po: any) => {
    console.log("🔍 Validating form for PO:", {
      hasCompany: !!po?.company,
      hasPropertyInfo: !!po?.propertyInfo,
      hasShippingInfo: !!po?.shippingInfo,
      hasSupplierInfo: !!po?.supplierInfo,
      hasLineItems: !!po?.lineItems,
      lineItemsCount: po?.lineItems?.length || 0
    })

    const errors: any = {}

    // Validate company
    if (!po?.company || po.company.trim() === "") {
      console.log("❌ Company validation failed: missing or empty")
      errors.company = "Company is required"
    }

    // Validate line items (most important validation)
    if (!po?.lineItems || po.lineItems.length === 0) {
      console.log("❌ Line items validation failed: no line items")
      errors.lineItems = "At least one line item is required"
    } else {
      console.log("🔍 Validating individual line items...")
      const lineItemErrors: { [key: string]: any } = {}
      po.lineItems.forEach((item: any, index: number) => {
        console.log(`🔍 Validating line item ${index + 1}:`, {
          id: item.id,
          hasGLCode: !!item.glcode,
          hasUnitNumber: !!item.unitNumber
        })

        if (!item.glcode?.trim()) {
          lineItemErrors[item.id] = { ...lineItemErrors[item.id], glCode: "GL Code is required" }
          console.log(`❌ Line item ${index + 1} missing GL Code`)
        }
        if (!item.unitNumber?.trim()) {
          lineItemErrors[item.id] = { ...lineItemErrors[item.id], unitNumber: "Unit Number is required" }
          console.log(`❌ Line item ${index + 1} missing Unit Number`)
        }
      })
      if (Object.keys(lineItemErrors).length > 0) {
        console.log("❌ Line item validation errors:", lineItemErrors)
        errors.lineItems = lineItemErrors
      } else {
        console.log("✅ All line items validated successfully")
      }
    }

    // Validate property information (relaxed validation)
    if (!po?.propertyInfo) {
      console.log("❌ Property info validation failed: missing")
      errors.propertyInfo = "Property information is required"
    }

    // Validate shipping information (relaxed validation)
    if (!po?.shippingInfo) {
      console.log("❌ Shipping info validation failed: missing")
      errors.shippingInfo = "Shipping information is required"
    }

    // Validate supplier information (relaxed validation)
    if (!po?.supplierInfo) {
      console.log("❌ Supplier info validation failed: missing")
      errors.supplierInfo = "Supplier information is required"
    }

    const errorCount = Object.keys(errors).length
    console.log(`🔍 Validation complete. Found ${errorCount} errors:`, errors)

    return errors
  }


  const formattedAmount = formatCurrency(totalAmount)

  const handleAddToPipeline = async () => {
    // Same validation as submitting for approval
    const poToValidate = editedPO || purchaseOrder
    const errors = validateForm(poToValidate)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      const firstError = document.querySelector('.border-red-500')
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      toast.error("Please fix the validation errors before drafting.")
      return
    }

    // Save if in edit mode
    if (isEditMode) {
      await handleSave();
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/purchase-orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: "Draft",
          person: user?.username || "System"
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status to Draft');
      }

      toast.success("Purchase order has been moved to Drafts.");
      router.push('/purchase-orders');

    } catch (error) {
      console.error('Error drafting purchase order:', error);
      toast.error(error instanceof Error ? error.message : "Failed to draft purchase order.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className=" min-h-screen bg-background">

      {/* Back Button and Title */}
      <div className="container mx-auto">

        {/* Success/Error Messages */}
        <AnimatePresence>
          {successMessage && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-800/30 rounded-full p-1 mt-0.5">
                <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-medium text-green-800 dark:text-green-300">Success</h3>
                <p className="text-green-700 dark:text-green-400 text-sm mt-1">{successMessage}</p>
              </div>
              <button className="ml-auto text-green-700 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300" onClick={() => setSuccessMessage(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div className="bg-red-100 dark:bg-red-800/30 rounded-full p-1 mt-0.5">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="font-medium text-red-800 dark:text-red-300">Error</h3>
                <p className="text-red-700 dark:text-red-400 text-sm mt-1">{errorMessage}</p>
              </div>
              <button className="ml-auto text-red-700 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300" onClick={() => setErrorMessage(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                {orderNumber}
              </h1>
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${getStatusColor(status)}`}>{status}</span>
            </div>
            <p className="text-muted-foreground mt-1">{orderNumber}</p>
          </div>

          <div className="flex flex-wrap gap-3">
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

            {/* Only show edit button in Draft or Reopened state */}
            {(status === "Draft" || status === "Reopened" || status === "Active") && (
              <Button
                className="bg-primary text-white flex items-center gap-2"
                onClick={() => setIsEditMode(!isEditMode)}
              >
                {isEditMode ? (
                  <>
                    <X className="h-4 w-4" />
                    Cancel Edit
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4" />
                    Edit
                  </>
                )}
              </Button>
            )}
            {isEditMode && (status === "Draft" || status === "Reopened" || status === "Active") && (
              <Button
                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2 ml-3"
                onClick={handleSaveEdit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - PO Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header Card */}
            <div className="bg-card rounded-lg border border-border p-5">
              <h2 className="text-lg font-medium mb-4 text-foreground">Order Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Company</h3>
                  {isEditMode ? (
                    <Input
                      value={editedPO?.company || ""}
                      onChange={(e) => setEditedPO({ ...editedPO, company: e.target.value })}
                      className="w-full"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{company || "CLK MULTIFAMILY MANAGEMENT"}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">WTN</h3>
                  {isEditMode ? (
                    <Input
                      value={editedPO?.wtn || ""}
                      onChange={(e) => setEditedPO({ ...editedPO, wtn: e.target.value })}
                      className="w-full"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{wtn || "7789783 (OFFLINE)"}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Order #</h3>
                  <p className="text-sm text-foreground">{orderNumber || id}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Property</h3>
                  {isEditMode ? (
                    <>
                      <Button variant="outline" className="w-full" onClick={() => setIsLinkModalOpen(true)}>
                        {editedPO?.propertyName || "Select a property"}
                      </Button>
                      <PropertyLinkModal
                        isOpen={isLinkModalOpen}
                        onClose={() => setIsLinkModalOpen(false)}
                        purchaseOrder={editedPO || purchaseOrder}
                        properties={workProperties}
                        onLinkProject={handleProjectLinked}
                      />
                    </>
                  ) : (
                    <p className="text-sm text-foreground">{propertyName || "Not linked"}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Order Date</h3>
                  {isEditMode ? (
                    <Input
                      type="date"
                      value={editedPO?.orderDate ? formatFriendlyDateOnly(editedPO.orderDate) : ""}
                      onChange={(e) => setEditedPO({ ...editedPO, orderDate: e.target.value })}
                      className="w-full"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{formatFriendlyDate(orderDate) || formatFriendlyDate(formattedDate)}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Order Status</h3>
                  <p className="text-sm text-foreground">{orderStatus || status}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Ordered By</h3>
                  {isEditMode ? (
                    <Input
                      value={editedPO?.orderedBy || ""}
                      onChange={(e) => setEditedPO({ ...editedPO, orderedBy: e.target.value })}
                      className="w-full"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{orderedBy || createdBy}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Supplier</h3>
                  {isEditMode ? (
                    <Input
                      value={editedPO?.supplier || ""}
                      onChange={(e) => setEditedPO({ ...editedPO, supplier: e.target.value })}
                      className="w-full"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{supplier || vendor}</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Ledger Type</h3>
                  {isEditMode ? (
                    <select
                      value={editedPO?.ledgerType || ""}
                      onChange={(e) => setEditedPO({ ...editedPO, ledgerType: e.target.value })}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="Expense">Expense</option>
                      <option value="Capital">Capital</option>
                      <option value="Revenue">Revenue</option>
                    </select>
                  ) : (
                    <p className="text-sm text-foreground">{ledgerType || "Expense"}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Property Information</h3>
                  <div className="border border-border rounded-md p-3 bg-muted/5">
                    {isEditMode ? (
                      <>
                        <Input
                          value={editedPO?.propertyInfo?.address || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              propertyInfo: { ...editedPO.propertyInfo, address: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="Address"
                        />
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={editedPO?.propertyInfo?.city || ""}
                            onChange={(e) =>
                              setEditedPO({
                                ...editedPO,
                                propertyInfo: { ...editedPO.propertyInfo, city: e.target.value },
                              })
                            }
                            className="w-full"
                            placeholder="City"
                          />
                          <Input
                            value={editedPO?.propertyInfo?.state || ""}
                            onChange={(e) =>
                              setEditedPO({
                                ...editedPO,
                                propertyInfo: { ...editedPO.propertyInfo, state: e.target.value },
                              })
                            }
                            className="w-20"
                            placeholder="State"
                          />
                        </div>
                        <Input
                          value={editedPO?.propertyInfo?.zip || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              propertyInfo: { ...editedPO.propertyInfo, zip: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="ZIP"
                        />
                        <Input
                          value={editedPO?.propertyInfo?.phone || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              propertyInfo: { ...editedPO.propertyInfo, phone: e.target.value },
                            })
                          }
                          className="w-full"
                          placeholder="Phone"
                        />
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-foreground">{propertyInfo?.address || "10707 INDUSTRIPLEX BLVD"}</p>
                        <p className="text-sm text-foreground">
                          {propertyInfo?.city || "BATON ROUGE"}, {propertyInfo?.state || "LA"}{" "}
                          {propertyInfo?.zip || "70809"}
                        </p>
                        <p className="text-sm text-foreground">PHONE: {propertyInfo?.phone || "(225) 291 9986"}</p>
                        {propertyInfo?.fax && <p className="text-sm text-foreground">FAX: {propertyInfo.fax}</p>}
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Shipping Information</h3>
                  <div className="border border-border rounded-md p-3 bg-muted/5">
                    {isEditMode ? (
                      <>
                        <Input
                          value={editedPO?.shippingInfo?.address || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              shippingInfo: { ...editedPO.shippingInfo, address: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="Address"
                        />
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={editedPO?.shippingInfo?.city || ""}
                            onChange={(e) =>
                              setEditedPO({
                                ...editedPO,
                                shippingInfo: { ...editedPO.shippingInfo, city: e.target.value },
                              })
                            }
                            className="w-full"
                            placeholder="City"
                          />
                          <Input
                            value={editedPO?.shippingInfo?.state || ""}
                            onChange={(e) =>
                              setEditedPO({
                                ...editedPO,
                                shippingInfo: { ...editedPO.shippingInfo, state: e.target.value },
                              })
                            }
                            className="w-20"
                            placeholder="State"
                          />
                        </div>
                        <Input
                          value={editedPO?.shippingInfo?.zip || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              shippingInfo: { ...editedPO.shippingInfo, zip: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="ZIP"
                        />
                        <Input
                          value={editedPO?.shippingInfo?.phone || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              shippingInfo: { ...editedPO.shippingInfo, phone: e.target.value },
                            })
                          }
                          className="w-full"
                          placeholder="Phone"
                        />
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-foreground">{shippingInfo?.address || "10707 INDUSTRIPLEX BLVD"}</p>
                        <p className="text-sm text-foreground">
                          {shippingInfo?.city || "BATON ROUGE"}, {shippingInfo?.state || "LA"}{" "}
                          {shippingInfo?.zip || "70809"}
                        </p>
                        <p className="text-sm text-foreground">PHONE: {shippingInfo?.phone || "(225) 291 9986"}</p>
                        {shippingInfo?.fax && <p className="text-sm text-foreground">FAX: {shippingInfo.fax}</p>}
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Supplier Information</h3>
                  <div className="border border-border rounded-md p-3 bg-muted/5">
                    {isEditMode ? (
                      <>
                        <Input
                          value={editedPO?.supplierInfo?.name || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              supplierInfo: { ...editedPO.supplierInfo, name: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="Name"
                        />
                        <Input
                          value={editedPO?.supplierInfo?.poBox || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              supplierInfo: { ...editedPO.supplierInfo, poBox: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="PO Box"
                        />
                        <Input
                          value={editedPO?.supplierInfo?.seller || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              supplierInfo: { ...editedPO.supplierInfo, seller: e.target.value },
                            })
                          }
                          className="w-full mb-2"
                          placeholder="Seller"
                        />
                        <Input
                          value={editedPO?.supplierInfo?.phone || ""}
                          onChange={(e) =>
                            setEditedPO({
                              ...editedPO,
                              supplierInfo: { ...editedPO.supplierInfo, phone: e.target.value },
                            })
                          }
                          className="w-full"
                          placeholder="Phone"
                        />
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-foreground">{supplierInfo?.name || "Chadwell Supply - CreditEDITeam@chadwellsupply.com"}</p>
                        <p className="text-sm text-foreground">{supplierInfo?.poBox || "5115 Joanne Kearney Blvd"}</p>
                        <p className="text-sm text-foreground">{supplierInfo?.seller || "Tampa, FL United States, 33619"}</p>
                        <p className="text-sm text-foreground">PHONE: {supplierInfo?.phone || "1-888-341-2423"}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items Card */}
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-foreground">Line Items</h2>
                {user?.userType === "enterprise" && status === "Active" && (
                  <Button
                    variant="outline"
                    onClick={handleAddItem}
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/80 text-white hover:text-white h-12 text-base"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Line Items
                  </Button>
                )}
              </div>

              {/* Show validation errors */}
              {formErrors.lineItems && typeof formErrors.lineItems === 'object' && Object.keys(formErrors.lineItems).length > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-red-100 dark:bg-red-800/30 rounded-full p-1 mt-0.5">
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-red-800 dark:text-red-300">Line Item Validation Errors</h3>
                      <p className="text-red-700 dark:text-red-400 text-sm mt-1">
                        Please review the highlighted line items below and provide the missing GL Code and Unit Number information.
                      </p>
                      <ul className="text-red-700 dark:text-red-400 text-sm mt-2 list-disc list-inside">
                        {Object.keys(formErrors.lineItems as { [key: string]: { glCode?: string; unitNumber?: string } }).map(itemId => {
                          const errors = (formErrors.lineItems as { [key: string]: { glCode?: string; unitNumber?: string } })[itemId]
                          const lineItem = (isEditMode ? editedPO?.lineItems : poLineItems)?.find((item: LineItem) => item.id === itemId)
                          return (
                            <li key={itemId}>
                              <strong>{lineItem?.sku || 'Unknown Item'}:</strong> {Object.values(errors).join(', ')}
                            </li>
                          )
                        })}
                  
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {typeof formErrors.lineItems === 'string' && formErrors.lineItems === "At least one line item is required" && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-red-100 dark:bg-red-800/30 rounded-full p-1 mt-0.5">
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-red-800 dark:text-red-300">No Line Items</h3>
                      <p className="text-red-700 dark:text-red-400 text-sm mt-1">
                        At least one line item is required before submitting for approval.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">SKU</th>
                      <th className="text-center py-2 px-3 text-sm font-medium text-muted-foreground">QTY</th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Description</th>
                      <th className="text-center py-2 px-3 text-sm font-medium text-muted-foreground">UOM</th>
                      <th className="text-right py-2 px-3 text-sm font-medium text-muted-foreground">Price</th>
                      <th className="text-right py-2 px-3 text-sm font-medium text-muted-foreground">Ext</th>
                      <th className="text-center py-2 px-3 text-sm font-medium text-muted-foreground">GL Code</th>
                      <th className="text-center py-2 px-3 text-sm font-medium text-muted-foreground">Unit #</th>
                      {isEditMode && (status === "Draft" || status === "Reopened" || status === "Active") && (
                        <th className="text-right py-2 px-3 text-sm font-medium text-muted-foreground">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {(isEditMode ? editedPO.lineItems : poLineItems).map((item: LineItem) => {
                      const unitPrice = formatCurrency(item.price)
                      const extensionPrice = formatCurrency(item.price * (item.quantity || 0))
                      const lineItemErrors = formErrors.lineItems && typeof formErrors.lineItems === 'object' ? formErrors.lineItems as { [key: string]: { glCode?: string; unitNumber?: string } } : null
                      const hasErrors = lineItemErrors && lineItemErrors[item.id]
                      const itemErrors = hasErrors ? lineItemErrors[item.id] : {}

                      return (
                        <tr key={item.id} className={`border-b border-border hover:bg-muted/50 ${hasErrors ? 'bg-red-50 dark:bg-red-900/10' : ''}`}>
                          <td className="py-3 px-3 text-sm text-foreground">{item.sku}</td>
                          <td className="py-3 px-3 text-center text-sm text-foreground">{item.quantity || 0}</td>
                          <td className="py-3 px-3 text-sm text-foreground">{item.description}</td>
                          <td className="py-3 px-3 text-center text-sm text-foreground">{item.uom}</td>
                          <td className="py-3 px-3 text-right text-sm text-foreground">{unitPrice}</td>
                          <td className="py-3 px-3 text-right text-sm font-medium text-foreground">{extensionPrice}</td>
                          <td className="py-3 px-3 text-center text-sm">
                            <div className="flex flex-col items-center">
                              {item.glcode ? (
                                <>
                                  <span className="font-medium text-foreground">{item.glcode}</span>
                                  <span className="text-xs text-muted-foreground">{item.glDescription}</span>
                                </>
                              ) : (
                                <span className="text-xs text-red-500">Missing GL Code</span>
                              )}
                              {itemErrors.glCode && (
                                <span className="text-xs text-red-500 mt-1">{itemErrors.glCode}</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center text-sm">
                            <div className="flex flex-col items-center">
                              <span className={`text-foreground ${!item.unitNumber ? 'text-red-500' : ''}`}>
                                {item.unitNumber || "Missing Unit #"}
                              </span>
                              {itemErrors.unitNumber && (
                                <span className="text-xs text-red-500 mt-1">{itemErrors.unitNumber}</span>
                              )}
                            </div>
                          </td>
                          {isEditMode && (status === "Draft" || status === "Reopened" || status === "Active") && (
                            <td className="py-3 px-3 text-right">
                              <button
                                className="text-muted-foreground hover:text-foreground mr-2"
                                onClick={() => handleEditLineItem(item)}
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                className="text-destructive hover:text-destructive/80"
                                onClick={() => handleDeleteLineItem(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-border bg-muted/50">
                      <td colSpan={6} className="py-3 px-3 text-right font-medium text-foreground">
                        Subtotal
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-foreground">{formatCurrency(subtotal || 0)}</td>
                      <td colSpan={isEditMode ? 3 : 2}></td>
                    </tr>
                    <tr className="border-t border-border">
                      <td colSpan={6} className="py-3 px-3 text-right font-medium text-foreground">
                        Shipping
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-foreground">{formatCurrency(shipping || 0)}</td>
                      <td colSpan={isEditMode ? 3 : 2}></td>
                    </tr>
                    <tr className="border-t border-border">
                      <td colSpan={6} className="py-3 px-3 text-right font-medium text-foreground">
                        Tax
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-foreground">{formatCurrency(tax || 0)}</td>
                      <td colSpan={isEditMode ? 3 : 2}></td>
                    </tr>
                    <tr className="border-t border-border bg-muted">
                      <td colSpan={6} className="py-3 px-3 text-right font-bold text-foreground">
                        Grand Total
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-foreground">{formatCurrency(grandTotal || totalAmount)}</td>
                      <td colSpan={isEditMode ? 3 : 2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>


            </div>

            {/* Notes Card */}
            <div className="bg-card rounded-lg border border-border p-5">
              <h2 className="text-lg font-medium mb-3 text-foreground">Notes</h2>
              {isEditMode ? (
                <Textarea
                  value={editedPO?.notes || ""}
                  onChange={(e) => setEditedPO({ ...editedPO, notes: e.target.value })}
                  className="min-h-[100px] w-full"
                  placeholder="Add notes about this purchase order..."
                />
              ) : (
                <p className="text-muted-foreground whitespace-pre-line">{notes || "No notes available."}</p>
              )}
            </div>

            {/* Buyer Notes */}
            <div className="bg-card rounded-lg border border-border p-5">
              <h2 className="text-lg font-medium mb-3 text-foreground">Buyer Notes</h2>
              {isEditMode ? (
                <Textarea
                  value={editedPO?.buyerNotes || ""}
                  onChange={(e) => setEditedPO({ ...editedPO, buyerNotes: e.target.value })}
                  className="min-h-[100px] w-full"
                  placeholder="Add buyer notes..."
                />
              ) : (
                <p className="text-muted-foreground whitespace-pre-line">{buyerNotes || "No buyer notes available."}</p>
              )}
            </div>
          </div>

          {/* Right Column - Actions and Timeline */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 flex flex-col h-[calc(100vh-6rem)] space-y-6">
              {/* Top Section: Actions + Savings (Fixed Height) */}
              <div className="space-y-6 flex-shrink-0">
                {/* Actions Card */}
                <Card className="flex-shrink-0">
                  <CardHeader>
                    <CardTitle>Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        {status === "Active" && (
                          <Button
                            className="w-full"
                            onClick={handleAddToPipeline}
                            disabled={isLoading}
                          >
                            <Send className="mr-2 h-4 w-4" />
                            Add to Pipeline
                          </Button>
                        )}
                        {(status === "Draft" || status === "Reopened" || status === "Active") && (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setIsEditMode(true)}
                            disabled={isLoading}
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit Purchase Order
                          </Button>
                        )}
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => setIsDeleteModalOpen(true)}
                          disabled={isLoading}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-green-50 dark:bg-green-950/20 flex-shrink-0">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                      <Badge className="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400">
                        {savingsPercentage}% OFF
                      </Badge>
                      {orderStatus === "Approved" || orderStatus === "Waiting" ? (
                        <span className="font-medium">You Saved</span>
                      ) : (
                        <span className="font-medium">You're Saving</span>
                      )}

                    </div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(Math.round(subtotal * (savingsPercentage / 100)))}
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      on this purchase order
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Bottom Section: Status + Budget Tracking (Flexible Height) */}
              <div className="flex flex-col gap-6 flex-grow min-h-0">
                {/* Status Tracking Card - Takes 40% of remaining space */}
                <div className="bg-card rounded-lg border border-border p-5 flex flex-col flex-[2] min-h-0">
                  <h2 className="text-lg font-medium mb-4 text-foreground flex-shrink-0">Status Tracking</h2>
                  <div className="space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 flex-grow">
                    {Array.isArray(orderHistory) && orderHistory.length > 0 ? (
                      orderHistory.map((event: any, index: number) => (
                        <div key={index} className="relative pl-10 p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                          <div className={`absolute left-4 top-4 w-3 h-3 rounded-full ${event.event === "Rejected" ? "bg-red-500" :
                            event.event === "Approved" ? "bg-green-500" :
                              "bg-primary"
                            }`}></div>
                          <div className="text-sm font-medium text-foreground">{event.event}</div>
                          <div className="text-xs text-muted-foreground">
                            {event.date} by {event.person}
                          </div>
                          {event.reason && (
                            <div className="text-xs text-muted-foreground mt-1 bg-muted/50 rounded p-2">
                              <span className="font-medium">Reason:</span> {event.reason}
                            </div>
                          )}
                          {event.comments && (
                            <div className="text-xs text-muted-foreground mt-1 bg-muted/50 rounded p-2">
                              <span className="font-medium">Comments:</span> {event.comments}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-muted-foreground italic p-3 rounded-lg bg-gray-100 dark:bg-gray-800">No history available</div>
                    )}
                  </div>
                </div>

                {/* Budget Tracking Card - Second Half */}
                {(() => {
                  // Build budgets per GL from API monthly values; prefer current month, else latest available
                  const normalizeGl = (code: string): string => (code || '').toString().replace(/\D/g, '')
                  const getBudgetForGLCode = (glCode: string): number => {
                    try {
                      if (!budgetsApi || !Array.isArray(budgetsApi)) return 0
                      const codeNorm = normalizeGl(glCode)
                      const currentMonthIndex = new Date().getMonth()
                      const currentYear = new Date().getFullYear()
                      if (budgetView === 'monthly') {
                        const monthlyRows = budgetsApi.filter((row: any) => row?.periodType === 'monthly' && row?.glAccount?.glCode && normalizeGl(row.glAccount.glCode) === codeNorm)
                        const exact = monthlyRows.find((row: any) => {
                          const start = row?.periodStart ? new Date(row.periodStart) : null
                          return start && start.getFullYear() === currentYear && start.getMonth() === currentMonthIndex
                        })
                        if (exact) return Number(exact.budgetAmount || 0)
                        if (monthlyRows.length > 0) {
                          monthlyRows.sort((a: any, b: any) => new Date(b.periodStart).getTime() - new Date(a.periodStart).getTime())
                          return Number(monthlyRows[0].budgetAmount || 0)
                        }
                        return 0
                      } else {
                        // YTD: prefer API ytd row, else sum monthly rows up to current month
                        const ytdRow = budgetsApi.find((row: any) => row?.periodType === 'ytd' && row?.glAccount?.glCode && normalizeGl(row.glAccount.glCode) === codeNorm)
                        if (ytdRow) return Number(ytdRow.budgetAmount || 0)
                        const monthlyRows = budgetsApi.filter((row: any) => row?.periodType === 'monthly' && row?.glAccount?.glCode && normalizeGl(row.glAccount.glCode) === codeNorm)
                        const sum = monthlyRows.reduce((acc: number, row: any) => {
                          const start = row?.periodStart ? new Date(row.periodStart) : null
                          if (start && start.getFullYear() === currentYear && start.getMonth() <= currentMonthIndex) {
                            acc += Number(row.budgetAmount || 0)
                          }
                          return acc
                        }, 0)
                        return sum
                      }
                    } catch {
                      return 0
                    }
                  }

                  // Group line items by GL Code and calculate totals
                  const glCodeData = (isEditMode ? editedPO.lineItems : poLineItems).reduce((acc: any, item: LineItem) => {
                    if (item.glcode && item.price && item.quantity) {
                      const glCode = item.glcode
                      const cost = Math.round((item.price * item.quantity) * 100) / 100 // Round to 2 decimal places

                      if (!acc[glCode]) {
                        acc[glCode] = {
                          glCode,
                          description: item.glDescription || 'Unknown',
                          totalSpent: 0,
                          budget: getBudgetForGLCode(glCode),
                          items: []
                        }
                      }

                      acc[glCode].totalSpent = Math.round((acc[glCode].totalSpent + cost) * 100) / 100 // Round to 2 decimal places
                      acc[glCode].items.push(item)
                    }
                    return acc
                  }, {})

                  const glCodes = Object.values(glCodeData)

                  return (
                    <div className="bg-card rounded-lg border border-border p-5 flex flex-col flex-[3] min-h-0">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-foreground flex-shrink-0">Budget Tracking </h3>
                        <div className="w-40">
                          <Select value={budgetView} onValueChange={(v: 'monthly' | 'ytd') => setBudgetView(v)}>
                            <SelectTrigger className="h-8 text-sm">
                              <SelectValue placeholder="Select view" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="monthly">Current Month</SelectItem>
                              <SelectItem value="ytd">Year to Date</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {!budgetsApi && (
                        <div className="text-sm text-muted-foreground italic">Loading budgets…</div>
                      )}
                      {budgetsApi && budgetsApi.length === 0 && (
                        <div className="text-sm text-muted-foreground italic">No budget data found</div>
                      )}
                      <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 space-y-4 flex-grow">
                        {glCodes.length === 0 ? (
                          <div className="text-sm text-muted-foreground italic">Add GL codes to see budget tracking</div>
                        ) : (
                          glCodes.map((gl: any) => {
                            const percentage = Math.min(((gl.totalSpent / 100) / gl.budget) * 100, 100)
                            const isOverBudget = gl.totalSpent / 100 > gl.budget
                            const isOnTrack = percentage >= 80 && percentage <= 100
                            const isUnderBudget = percentage < 80

                                                          return (
                                <div key={gl.glCode} className="p-4 rounded-lg border border-border bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <h4 className="font-medium text-foreground">{gl.glCode}</h4>
                                    <p className="text-sm text-muted-foreground">{gl.description}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-foreground">
                                      {formatCurrency(gl.totalSpent)} / ${gl.budget}
                                    </p>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${isOverBudget
                                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                      : isOnTrack
                                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                      }`}>
                                      {isOverBudget ? 'Over Budget' : isOnTrack ? 'On Track' : 'Under Budget'}
                                    </span>
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                    <span>{percentage.toFixed(1)}% used</span>
                                    <span>{gl.items.length} item{gl.items.length !== 1 ? 's' : ''}</span>
                                  </div>
                                  <Progress
                                    value={percentage}
                                    className={`h-2 ${isOverBudget
                                      ? '[&>div]:bg-red-500'
                                      : isOnTrack
                                        ? '[&>div]:bg-yellow-500'
                                        : '[&>div]:bg-green-500'
                                      }`}
                                  />
                                </div>
                                {isOverBudget && (
                                  <div className="text-xs text-red-600 dark:text-red-400 font-medium">
                                    Over budget by {formatCurrency(Math.round((gl.totalSpent / 100 - gl.budget) * 100))}
                                  </div>
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals (Approve, Reject, Delete, Send, Link, ItemEdit, Export, LineItemForm) - Unchanged */}
      <PropertyLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        purchaseOrder={editedPO || purchaseOrder}
        properties={workProperties}
        onLinkProject={handleProjectLinked}
      />
      {isDeleteModalOpen && (
        /* Delete Modal */ <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-center mb-4">
                <div className="bg-muted rounded-full p-3">
                  <Trash2 className="h-8 w-8 text-red-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-center mb-2">Delete Purchase Order</h3>
              <p className="text-gray-600 dark:text-gray-300 text-center mb-6">
                Are you sure you want to delete this purchase order? This action cannot be undone.
              </p>
              <div className="flex justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleDelete}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    "Delete"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ExportOptionsModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        purchaseOrder={purchaseOrder}
        mode={exportMode}
        onExport={handleExportData}
      />
      <LineItemForm
        isOpen={isLineItemFormOpen}
        onClose={() => {
          setIsLineItemFormOpen(false)
          setSelectedLineItem(undefined)
        }}
        onSave={handleSaveLineItem}
        item={selectedLineItem}
        propertyOptions={workProperties}
      />
      {isReopenModalOpen && (
        /* Reopen Modal */ <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-center mb-4">
                <div className="bg-muted rounded-full p-3">
                  <Edit className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-center mb-2">Reopen Purchase Order</h3>
              <p className="text-gray-600 dark:text-gray-300 text-center mb-4">
                This will set the purchase order back to Pending status for review and potential approval.
              </p>
              <div className="mb-4">
                <label htmlFor="reopen-comments" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Comments <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="reopen-comments"
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  rows={4}
                  value={reopenComments}
                  onChange={(e) => setReopenComments(e.target.value)}
                  placeholder="Provide details about changes made or reasons for reopening..."
                  disabled={isLoading}
                ></textarea>
                {errorMessage && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {errorMessage}
                  </p>
                )}
              </div>
              <div className="flex justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsReopenModalOpen(false)
                    setReopenComments("")
                    setErrorMessage(null)
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {isGeneratingReport && (
        /* Generating Report Overlay */ <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 text-center">
              <div className="inline-block animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
              <h3 className="text-xl font-semibold mb-2">Generating Report</h3>
              <p className="text-gray-600">Please wait while we generate your report...</p>
              <div className="mt-4 text-sm text-gray-500">This may take a few moments</div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}


export default function PurchaseOrderDetail() {
  return (
    <SavingsProvider>
      <PurchaseOrderEnterprise />
    </SavingsProvider>
  )
}
