"use client"

import { X, Minus, Plus, ShoppingCart, ArrowLeft, Check, PartyPopper, RefreshCw, LoaderPinwheel, CreditCard, ArrowDown, ChevronDown } from "lucide-react"
import React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AnimatePresence, motion } from "framer-motion"
import type { Product, PurchaseOrder } from "@/types"
import { useEffect, useState, useMemo } from "react"
import { useSavings } from "@/hooks/use-savings"
import { useAuth } from "@/hooks/use-auth"
import { useProperty } from "@/contexts/property-context"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface POItem extends Product {
  quantityInPO: number
  originalPrice?: number
}

interface POWidgetProps {
  showPOWidget: boolean
  setShowPOWidget: (show: boolean) => void
  items: POItem[]
  onUpdateQuantity: (id: string, quantity: number) => void
  onSavePO: () => void
  clearItems: () => void
  propertyId: string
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
  },
  editingPOId?: string | null
  originalLineItemSKUs?: Set<string>,
  originalLineItems?: { id: string; sku: string; quantity: number }[],
}

export function POWidget({
  showPOWidget,
  setShowPOWidget,
  items,
  onUpdateQuantity,
  onSavePO,
  clearItems,
  propertyId,
  orderedBy,
  supplier,
  supplierInfo,
  editingPOId,
  originalLineItemSKUs = new Set(),
  originalLineItems = [],
}: POWidgetProps) {
  const [shouldBump, setShouldBump] = useState(false)
  const [poWidgetMode, setPoWidgetMode] = useState<"cart" | "success" | "confirmation" | "loading" | "merge-overwrite" | "wait">("wait")
  const [isFinalizing, setIsFinalizing] = useState(false)
  const [currentAction, setCurrentAction] = useState<"create" | "update" | "merge" | "overwrite" | null>(null)
  const [existingActivePO, setExistingActivePO] = useState<PurchaseOrder | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const { savingsPercentage } = useSavings()
  const { isPublicViewActive } = useAuth()
  const { selectedProperty } = useProperty()
  const router = useRouter()

  const originalItemMap = useMemo(() => {
    const map = new Map<string, { id: string; quantity: number }>()
    originalLineItems.forEach(li => map.set(li.sku, { id: li.id, quantity: li.quantity }))
    return map
  }, [originalLineItems])

  // Calculate total amount and savings
  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const itemTotal = item.price * item.quantityInPO
      return sum + itemTotal
    }, 0)
  }, [items])

  const savings = useMemo(() => {
    // Calculate savings based on original prices vs discounted prices
    return items.reduce((sum, item) => {
      // Calculate original price from discounted price
      const discountMultiplier = (100 - savingsPercentage) / 100
      const originalPrice = Math.round(item.price / discountMultiplier)
      const originalTotal = originalPrice * item.quantityInPO
      const discountedTotal = item.price * item.quantityInPO
      return sum + (originalTotal - discountedTotal)
    }, 0)
  }, [items, savingsPercentage])

  const calculateTax = (amountCents: number) => Math.round(amountCents * 0.07)

  // Trigger bump animation when items change
  useEffect(() => {
    setShouldBump(true)
    const timer = setTimeout(() => setShouldBump(false), 200)
    return () => clearTimeout(timer)
  }, [items.map(item => item.quantityInPO).join(',')])

  // Auto-transition from wait mode to cart mode when items are added
  useEffect(() => {
    if (poWidgetMode === "wait" && items.length > 0) {
      setPoWidgetMode("cart")
    } else if (poWidgetMode === "cart" && items.length === 0) {
      setPoWidgetMode("wait")
    }
  }, [items.length, poWidgetMode])

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    // Locate the item
    const item = items.find(i => i.id === itemId)
    if (!item) return

    // If we are in editing mode and the item already exists on server, hit API immediately
    if (editingPOId && originalItemMap.has(item.sku)) {
      const lineItemId = originalItemMap.get(item.sku)!.id

      try {
        if (newQuantity <= 0) {
          // Remove the item from PO
          const res = await fetch(`/api/purchase-orders/editing/remove-items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ poId: editingPOId, lineItemIds: [lineItemId], orderedBy }),
          })
          if (!res.ok) {
            const err = await res.json()
            throw new Error(err.message || err.error || 'Failed to remove item')
          }
        } else {
          // Update quantity
          const res = await fetch(`/api/purchase-orders/editing/update-quantity`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ poId: editingPOId, updates: [{ id: lineItemId, quantity: newQuantity }], orderedBy }),
          })
          if (!res.ok) {
            const err = await res.json()
            throw new Error(err.message || err.error || 'Failed to update quantity')
          }
        }
        // Update local UI
        onUpdateQuantity(itemId, newQuantity)
      } catch (err: any) {
        toast.error(err.message || 'Failed to update line item.')
      }
    } else {
      // Item is new or not in editing mode: just update client state
      onUpdateQuantity(itemId, newQuantity)
    }
  }

  const handleClose = async () => {
    // If user is in an explicit editing session, revert the PO status to Active before closing.
    if (editingPOId) {
      setIsFinalizing(true)
      toast.info("Cancelling edit and returning to purchase order...");
      try {
        const response = await fetch(`/api/purchase-orders/${editingPOId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Active', person: orderedBy }),
        });

        if (!response.ok) {
          throw new Error('Failed to revert PO status.');
        }

        router.push(`/purchase-orders/${editingPOId}`);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not cancel edit.");
        setIsFinalizing(false);
      } finally {
        // Clear items regardless of success or failure in this flow
        clearItems()
        setShowPOWidget(false)
        setPoWidgetMode("wait")
        setIsExpanded(false)
      }
    } else {
      // For a new cart (including the merge/overwrite step), just clear the cart and close.
      // This does not affect the existing active PO.
      clearItems()
      setShowPOWidget(false)
      setPoWidgetMode("wait")
      setIsExpanded(false)
    }
  }

  const handleContinueShopping = () => {
    if (poWidgetMode === "confirmation") {
      setPoWidgetMode("cart")
    }
  }

  const handleCollapse = () => {
    setIsExpanded(false)
    // Reset to wait mode when collapsing if no items, otherwise to cart mode
    if (items.length === 0) {
      setPoWidgetMode("wait")
    } else {
      setPoWidgetMode("cart")
    }
  }

  const handleCreatePO = () => {
    if (isPublicViewActive) {
      // Navigate to checkout for public users
      router.push('/checkout')
    } else {
      setPoWidgetMode("confirmation")
    }
  }

  const handleFinalizePO = async () => {
    if (isFinalizing) return // Prevent double-clicks
    setIsFinalizing(true)

    try {
      // Show loading indicator immediately
      setPoWidgetMode("loading")
      const loadingStartTime = Date.now()

      const response = await fetch('/api/purchase-orders/active');
      const activePO = await response.json();

      if (activePO) {
        setExistingActivePO(activePO);
        setPoWidgetMode("merge-overwrite");
        setIsFinalizing(false);
        return;
      }

      // If no active PO, proceed with creation
      await createNewPO();

    } catch (error: any) {
      toast.error(error?.message || 'An unexpected error occurred.')
      setPoWidgetMode("confirmation")
    } finally {
      // This part is reached only if modal is not opened
      setIsFinalizing(false)
    }
  }

  const handleMergePO = async () => {
    setCurrentAction("merge")
    setPoWidgetMode("loading")
    setIsFinalizing(true)

    try {
      if (!existingActivePO) {
        throw new Error("No existing PO to merge with.")
      }

      // Prepare line items for merging
      const newLineItems = items.map(item => ({
        sku: item.sku,
        price: item.price,
        description: item.name,
        uom: item.uom || "EA",
        quantity: item.quantityInPO,
        non_taxable: true,
        glcode: "",
        glDescription: "",
        unitNumber: "",
      }))

      const response = await fetch('/api/purchase-orders/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          existingPOId: existingActivePO.id,
          newLineItems: newLineItems
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.details || 'Failed to merge purchase order')
      }

      const result = await response.json()
      await handleSuccessFlow(result)
    } catch (error: any) {
      toast.error(error?.message || 'Failed to merge purchase order.')
      setPoWidgetMode("merge-overwrite")
    } finally {
      setIsFinalizing(false)
    }
  }

  const handleOverwritePO = async () => {
    setCurrentAction("overwrite");
    setPoWidgetMode("loading");
    setIsFinalizing(true);

    try {
      if (!existingActivePO) {
        throw new Error("No existing PO to overwrite.");
      }

      // First, change the existing active PO to Draft status
      const overwriteResponse = await fetch('/api/purchase-orders/overwrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          existingPOId: existingActivePO.id,
          confirm: true
        }),
      });

      if (!overwriteResponse.ok) {
        const errorData = await overwriteResponse.json();
        throw new Error(errorData.error || errorData.details || 'Failed to overwrite existing PO.');
      }

      // Now proceed to create the new PO
      setCurrentAction("create"); // Reset action for the new PO creation
      await createNewPO();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to overwrite purchase order.');
      setPoWidgetMode("merge-overwrite");
      setIsFinalizing(false);
    }
  }

  const handleAddNewItemsToPO = async () => {
    setCurrentAction("update")
    setIsFinalizing(true);
    setPoWidgetMode("loading");

    try {
      if (!editingPOId) {
        throw new Error("No editing PO ID found to update.");
      }

      // Diff logic
      const currentSkus = new Set(items.map(i => i.sku))

      // Removed items: in original but not in current
      const removedItemIds: string[] = []
      originalLineItems.forEach(li => {
        if (!currentSkus.has(li.sku)) removedItemIds.push(li.id)
      })

      // Quantity updates
      const quantityUpdates: { id: string; quantity: number }[] = []
      items.forEach(item => {
        const original = originalItemMap.get(item.sku)
        if (original && original.quantity !== item.quantityInPO) {
          quantityUpdates.push({ id: original.id, quantity: item.quantityInPO })
        }
      })

      // Filter for only the new items added to the cart
      const newItems = items.filter(item => !originalLineItemSKUs.has(item.sku));

      // Decide which endpoint to hit based on changes priority: newItems > quantityUpdates > removals

      if (newItems.length > 0) {
        const payload = {
          poId: editingPOId,
          lineItems: newItems.map(item => ({
            sku: item.sku,
            price: item.price,
            description: item.name,
            uom: item.uom || "EA",
            quantity: item.quantityInPO,
            non_taxable: true,
            glcode: "",
            glDescription: "",
            unitNumber: "",
          })),
          orderedBy,
        }

        const res = await fetch(`/api/purchase-orders/editing/add-items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || errorData.error || 'Failed to add items')
        }
        const result = await res.json()
        await handleSuccessFlow(result)
        return
      }

      if (quantityUpdates.length > 0) {
        const res = await fetch(`/api/purchase-orders/editing/update-quantity`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ poId: editingPOId, updates: quantityUpdates, orderedBy }),
        })
        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || errorData.error || 'Failed to update quantities')
        }
        const result = await res.json()
        await handleSuccessFlow(result)
        return
      }

      if (removedItemIds.length > 0) {
        const res = await fetch(`/api/purchase-orders/editing/remove-items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ poId: editingPOId, lineItemIds: removedItemIds, orderedBy }),
        })
        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || errorData.error || 'Failed to remove items')
        }
        const result = await res.json()
        await handleSuccessFlow(result)
        return
      }

      // No changes: just set status back to Active and redirect
      await fetch(`/api/purchase-orders/${editingPOId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Active', person: orderedBy }),
      })
      router.push(`/purchase-orders/${editingPOId}`)
      return
    } catch (error: any) {
      toast.error(error.message || 'Failed to update purchase order.');
      setPoWidgetMode("confirmation");
    } finally {
      setIsFinalizing(false);
    }
  };

  const handleConfirmOverwrite = async () => {
    // Use the new overwrite handler
    await handleOverwritePO();
  }

  const createNewPO = async () => {
    setCurrentAction("create")
    
    // Use selected property data or fallback to props
    // Use locationId for PO generation instead of database ID
    const activePropertyId = selectedProperty?.locationId || propertyId
    const activePropertyName = selectedProperty?.name || "Default Property"
    
    // Build property address from selected property
    const propertyAddress = selectedProperty ? 
      [selectedProperty.address, selectedProperty.city, selectedProperty.state, selectedProperty.zip]
        .filter(Boolean)
        .join(', ') || selectedProperty.address
      : "10707 INDUSTRIPLEX BLV, BATON ROUGE, LA, 70809"
    
    const propertyCity = selectedProperty?.city || "BATON ROUGE"
    const propertyState = selectedProperty?.state || "LA"
    const propertyZip = selectedProperty?.zip || "70809"
    
    const purchaseOrder = {
      date: new Date().toISOString(),
      status: "Active",
      orderStatus: "Active",
      totalAmount,
      vendor: supplier,
      items: items.length,
      propertyId: selectedProperty?.id || propertyId, // Use database ID for relationship
      locationId: activePropertyId, // Use locationId for PO generation
      propertyName: activePropertyName,
      createdBy: orderedBy,
      approvedBy: null,
      notes: "",
      lineItems: items.map(item => ({
        id: item.id,
        sku: item.sku,
        price: item.price,
        description: item.name,
        uom: item.uom || "EA",
        glcode: "",
        glDescription: "",
        unitNumber: "",
        non_taxable: true,
        quantity: item.quantityInPO
      })),
      company: "CLK MULTIFAMILY MANAGEMENT",
      wtn: "7789783",
      orderNumber: '', // Server will generate this
      orderDate: new Date().toISOString().split("T")[0],
      reportDate: new Date().toISOString().split("T")[0],
      orderedBy,
      supplier,
      ledgerType: "Expense",
      supplierInfo,
      subtotal: totalAmount,
      savings: savings,
      shipping: 0,
      tax: calculateTax(totalAmount),
      grandTotal: totalAmount + calculateTax(totalAmount),
      buyerNotes: "",
      orderHistory: [{ date: new Date().toISOString(), event: "Created", person: orderedBy }],
      orderRouting: { currentEvent: "Draft", person: orderedBy, comment: "", deadline: "" },
      invoiceDetails: {},
      mirn: "",
      propertyInfo: {
        address: propertyAddress.split(',')[0] || "10707 INDUSTRIPLEX BLV",
        city: propertyCity,
        state: propertyState,
        zip: propertyZip,
        phone: "(225) 291 9986",
        fax: "(225) 291 9986"
      },
      shippingInfo: {
        address: propertyAddress.split(',')[0] || "10707 INDUSTRIPLEX BLV",
        city: propertyCity,
        state: propertyState,
        zip: propertyZip,
        phone: "(225) 291 9986",
        fax: "(225) 291 9986"
      }
    }

    const response = await fetch('/api/purchase-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(purchaseOrder),
    });

    if (response.status === 409) {
      // Active PO conflict detected
      const conflictData = await response.json()
      if (conflictData.requiresAction && conflictData.existingPO) {
        setExistingActivePO(conflictData.existingPO as any)
        setPoWidgetMode("merge-overwrite")
        return // Don't proceed further, wait for user action
      }
    }

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || errorData.error || 'Failed to save purchase order')
    }

    const result = await response.json();
    await handleSuccessFlow(result);
  }

  const handleSuccessFlow = async (result: any) => {
    // Ensure minimum loading duration has passed
    const minLoadingDuration = 2000;
    const loadingStartTime = Date.now(); // This should be set at the beginning of handleFinalizePO
    const loadingElapsed = Date.now() - loadingStartTime
    const remainingLoadingTime = Math.max(0, minLoadingDuration - loadingElapsed)
    if (remainingLoadingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingLoadingTime))
    }

    if ((result.success || result.purchaseOrder) && (result.purchaseOrder?.id || result.updatedPurchaseOrder?.id)) {
      setPoWidgetMode("success")
      await new Promise(resolve => setTimeout(resolve, 3000))
      onSavePO()
      await new Promise(resolve => setTimeout(resolve, 1000))
      router.push(`/purchase-orders`)
    } else {
      throw new Error('Failed to process purchase order ID')
    }
  }

  const loadingTexts = {
    create: "Creating Purchase Order...",
    update: "Updating Purchase Order...",
    merge: "Merging Your Items...",
    overwrite: "Overwriting Purchase Order...",
    default: "Processing Your Request..."
  }

  const successTexts = {
    create: "Purchase Order Created Successfully!",
    update: "Purchase Order Updated Successfully!",
    merge: "Items Merged Successfully!",
    overwrite: "Purchase Order Overwritten Successfully!",
    default: "Request Processed Successfully!"
  }

  // Dynamic text based on view mode
  const widgetTitle = isPublicViewActive ? "Shopping Cart" : "Current Purchase Order"
  const buttonText = isPublicViewActive ? "Proceed to Checkout" : "Complete Purchase Order"
  const confirmationTitle = isPublicViewActive ? "Cart Summary" : "Purchase Order Details"
  const finalizeText = isPublicViewActive ? "Place Order" : editingPOId ? "Update Order" : "Finalize Order"

  return (
    <>
      <AnimatePresence mode="wait">
        {/* FAB - Floating Action Button */}
        {showPOWidget && !isExpanded && (
          <motion.div
            id="po-widget-fab"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50"
          >
            <motion.button
              onClick={() => setIsExpanded(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white hover:bg-gray-50 text-gray-900 rounded-full px-6 py-3 shadow-lg border border-gray-200 flex items-center gap-3 min-w-fit relative"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <ShoppingCart className="h-5 w-5 text-white" />
                  {items.length > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold"
                    >
                      {items.length}
                    </motion.div>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-start min-w-0">
                {items.length > 0 ? (
                  <>
                    <div className="text-sm font-medium whitespace-nowrap text-gray-900">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(totalAmount / 100)}
                    </div>
                    <div className="whitespace-nowrap">
                      <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                        Save {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(savings / 100)}
                      </Badge>
                    </div>
                  </>
                ) : (
                  <div className="text-sm font-medium whitespace-nowrap text-gray-900">
                    Ready to shop
                  </div>
                )}
              </div>
            </motion.button>
          </motion.div>
        )}

        {/* Expanded PO Widget */}
        {showPOWidget && isExpanded && (items.length > 0 || poWidgetMode === "success" || poWidgetMode === "loading" || poWidgetMode === "wait") && (
          <motion.div
            id="po-widget-fab"
            key={poWidgetMode}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{
              duration: 0.3,
              ease: "easeOut"
            }}
            className={`fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-background border-primary dark:border-none rounded-lg shadow-xl p-4 z-50 ${poWidgetMode === "confirmation" || poWidgetMode === "success" || poWidgetMode === "loading" || poWidgetMode === "merge-overwrite"
              ? "max-w-md w-[calc(100%-2rem)] md:w-full"
              : "max-w-sm w-[calc(100%-2rem)] md:w-full"
              }`}
          >
            {poWidgetMode === "wait" ? (
              // Wait Mode - Default state
              <motion.div
                className="flex flex-col items-center justify-center py-8 text-center relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={handleCollapse}
                  className="absolute top-2 right-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label="Collapse widget"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <motion.div
                  animate={{
                    scale: [1, 1.05, 1]
                  }}
                  transition={{
                    scale: {
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }
                  }}
                  className="mb-4"
                >
                  <ShoppingCart className="w-12 h-12 text-primary" />
                </motion.div>
                <motion.h3
                  className="text-xl font-semibold mb-2 text-primary"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Ready to Shop
                </motion.h3>
                <motion.p
                  className="text-sm text-muted-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Add items to your cart to get started
                </motion.p>
                <motion.div
                  className="mt-4 text-xs text-muted-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Your cart is empty
                </motion.div>
              </motion.div>
            ) : poWidgetMode === "loading" ? (
              // Loading State
              <motion.div
                className="flex flex-col items-center justify-center py-8 text-center relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={handleCollapse}
                  className="absolute top-2 right-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label="Collapse widget"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <motion.div
                  animate={{
                    rotate: 360,
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    rotate: {
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear"
                    },
                    scale: {
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }
                  }}
                  className="mb-4"
                >
                  <LoaderPinwheel className="w-12 h-12 text-primary animate-spin" />
                </motion.div>
                <motion.h3
                  className="text-xl font-semibold mb-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {loadingTexts[currentAction || "default"]}
                </motion.h3>
                <motion.p
                  className="text-sm text-muted-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Please wait while we process your request
                </motion.p>
              </motion.div>
            ) : poWidgetMode === "success" ? (
              // Success Animation Mode
              <motion.div
                className="flex flex-col items-center justify-center py-8 text-center relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={handleCollapse}
                  className="absolute top-2 right-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label="Collapse widget"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: 0.1
                  }}
                  className="relative mb-4"
                >
                  <motion.div
                    className="absolute -inset-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.8, 1.2, 1.4] }}
                    transition={{
                      duration: 1.5,
                      times: [0, 0.5, 1],
                      repeat: 0
                    }}
                  >
                    <div className="w-full h-full bg-green-500/20 rounded-full blur-xl" />
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: 0.2
                    }}
                    className="relative"
                  >
                    <PartyPopper className="w-12 h-12 text-green-500" />
                  </motion.div>
                </motion.div>
                <motion.h3
                  className="text-xl font-semibold text-green-600 dark:text-green-500 mb-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  {successTexts[currentAction || "default"]}
                </motion.h3>
                <motion.p
                  className="text-sm text-muted-foreground"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  {isPublicViewActive
                    ? "Your order has been submitted and will be processed shortly."
                    : "Your order has been created."}
                </motion.p>
                <motion.div
                  className="flex items-center gap-2 mt-4 text-xs text-muted-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 1, 0.5]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </motion.div>
                  {isPublicViewActive ? "Redirecting to order confirmation..." : "Redirecting to purchase orders in a moment..."}
                </motion.div>
              </motion.div>
            ) : poWidgetMode === "cart" ? (
              // Cart Mode
              <>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium text-gray-800 dark:text-gray-100">
                    {widgetTitle}
                  </h3>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    aria-label={`Collapse ${isPublicViewActive ? 'shopping cart' : 'purchase order widget'}`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate text-gray-700 dark:text-gray-200">{item.name}</div>
                        <div className="text-gray-500 dark:text-white text-xs">
                          {item.vendor} - 
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(item.price / 100)}
                          <span className="text-xs text-green-700 font-semibold bg-green-100 dark:text-green-500 dark:bg-transparent ml-1 rounded px-1.5 py-0.5">
                            {savingsPercentage}% off
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <div className="flex items-center">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantityInPO - 1)}
                            className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 h-6 w-6 flex items-center justify-center rounded-l text-xs"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            -
                          </button>
                          <span className="bg-gray-50 dark:bg-gray-600 px-2 py-1 text-xs min-w-[2rem] text-center text-gray-700 dark:text-gray-200">
                            {item.quantityInPO}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantityInPO + 1)}
                            className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 h-6 w-6 flex items-center justify-center rounded-r text-xs"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t dark:border-none pt-3">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium text-gray-700 dark:text-gray-200">Total:</span>
                    <motion.span
                      className="text-xs text-green-700 font-semibold dark:text-green-500 dark:bg-transparent rounded px-1.5 py-0.5"
                      animate={{ scale: shouldBump ? 1.15 : 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    >
                      Savings:
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(savings / 100)}
                    </motion.span>
                    <span className="font-bold text-green-600 dark:text-green-400">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(totalAmount / 100)}
                    </span>
                  </div>

                  <Button
                    onClick={handleCreatePO}
                    className="w-full bg-primary hover:bg-primary/90 text-white dark:bg-primary dark:hover:bg-primary/90 text-sm gap-1"
                    type="button"
                  >
                    {isPublicViewActive ? (
                      <CreditCard className="h-4 w-4" />
                    ) : (
                      <ShoppingCart className="h-4 w-4" />
                    )}
                    {buttonText} ({items.length} items)
                  </Button>
                </div>
              </>
            ) : poWidgetMode === "merge-overwrite" ? (
              // Merge/Overwrite Mode
              <>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium text-gray-800 dark:text-gray-100">Active PO Found</h3>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    aria-label="Collapse"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">You already have an active purchase order. What would you like to do?</p>
                  {existingActivePO && (
                    <div className="border bg-muted/50 rounded-lg p-3">
                      <h4 className="font-semibold mb-2 text-xs text-muted-foreground">Existing Active PO</h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <div>
                          <div className="text-gray-500 text-xs">PO Number</div>
                          <div className="font-medium text-primary">{existingActivePO.orderNumber}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Vendor</div>
                          <div className="font-medium">{existingActivePO.vendor}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Total Items</div>
                          <div className="font-medium">{existingActivePO.items}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Total Amount</div>
                          <div className="font-medium">
                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(existingActivePO.totalAmount / 100)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    <Button onClick={handleMergePO} className="w-full" disabled={isFinalizing}>Merge Cart with Active PO</Button>
                    <Button variant="destructive" onClick={handleConfirmOverwrite} className="w-full" disabled={isFinalizing}>Overwrite Active PO</Button>
                    <Button variant="outline" onClick={() => setPoWidgetMode("confirmation")} className="w-full">Go Back</Button>
                  </div>
                </div>
              </>
            ) : (
              // Confirmation Mode (only for non-public users)
              !isPublicViewActive && (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleContinueShopping}
                        className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                        aria-label="Back to cart"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <h3 className="font-medium text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        {confirmationTitle}
                      </h3>
                    </div>
                    <button
                      onClick={() => setIsExpanded(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                      aria-label="Collapse purchase order widget"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-lg bg-muted p-4">
                      <div className="mb-3">
                        <span className="text-sm font-medium text-muted-foreground">Confirm Your Order</span>
                        <h4 className="text-lg font-bold text-primary dark:text-slate-200">Ready to Finalize</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-muted-foreground">Total Items:</span>
                          <p className="font-semibold">{items.length} items</p>
                        </div>
                        <div>
                          <span className="font-medium text-muted-foreground">Total Amount:</span>
                          <p className="font-bold text-green-600">
                            {new Intl.NumberFormat("en-US", {
                              style: "currency",
                              currency: "USD",
                            }).format(totalAmount / 100)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                      <p>
                        Your purchase order will be created and sent for approval.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" onClick={handleContinueShopping} className="flex-1" type="button">
                        Continue Shopping
                      </Button>
                      <Button
                        onClick={editingPOId ? handleAddNewItemsToPO : handleFinalizePO}
                        className={`flex-1 gap-1 ${totalAmount < 200 ? "bg-green-600 hover:bg-green-700" : ""}`}
                        type="button"
                        disabled={isFinalizing}
                      >
                        {isFinalizing ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                            Finalizing...
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4" />
                            {finalizeText}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
} 