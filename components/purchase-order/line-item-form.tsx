"use client"

import { useState, useEffect } from "react"
import { X, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { GLCodeSelector } from "./gl-code-selector"
import { LineItem } from "@/types"
import { toast } from "sonner"

interface LineItemFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (item: LineItem) => void
  item?: LineItem
  propertyOptions: { id: string; name: string }[]
}

export function LineItemForm({ isOpen, onClose, onSave, item, propertyOptions }: LineItemFormProps) {
  const [sku, setSku] = useState(item?.sku || "")
  const [quantity, setQuantity] = useState(item?.quantity || 1)
  const [description, setDescription] = useState(item?.description || "")
  const [uom, setUom] = useState(item?.uom || "EA")
  const [price, setPrice] = useState(item?.price || "")
  const [glcode, setGlcode] = useState(item?.glcode || "")
  const [glDescription, setGlDescription] = useState(item?.glDescription || "")
  const [unitNumber, setUnitNumber] = useState(item?.unitNumber || "")
  const [nonTaxable, setNonTaxable] = useState(item?.non_taxable || false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, boolean>>({})


  // Update form fields when item changes
  useEffect(() => {
    if (item) {
      setSku(item.sku || "")
      setQuantity(item.quantity || 1)
      setDescription(item.description || "")
      setUom(item.uom || "EA")
      setPrice(item.price?.toString() || "")
      setGlcode(item.glcode || "")
      setGlDescription(item.glDescription || "")
      setUnitNumber(item.unitNumber || "")
      setNonTaxable(item.non_taxable || false)
    }
  }, [item])

  useEffect(() => {
    if (isOpen && item && !item.glcode) {
      // If opened from Add button (no GL code), focus on GL code field
      const glCodeInput = document.getElementById('glcode')
      if (glCodeInput) {
        glCodeInput.focus()
      }
    }
  }, [isOpen, item])

  const handleSave = () => {
    // Validate form
    const newErrors: Record<string, boolean> = {}

    if (!sku.trim()) newErrors.sku = true
    if (!quantity || quantity < 1) newErrors.quantity = true
    if (!description.trim()) newErrors.description = true
    if (!uom.trim()) newErrors.uom = true
    if (!price || Number.parseFloat(price.toString()) <= 0) newErrors.price = true
    if (!glcode.trim()) newErrors.glcode = true
    if (!glDescription.trim()) newErrors.glDescription = true

    setErrors(newErrors)

    // If there are errors, don't submit
    if (Object.keys(newErrors).length > 0) {
      return
    }

    setIsLoading(true)

    // Create the line item object
    const lineItem: LineItem = {
      id: item?.id || Date.now().toString(),
      sku,
      description,
      price: Number.parseFloat(price.toString()),
      uom,
      glcode,
      glDescription,
      unitNumber,
      non_taxable: nonTaxable,
      quantity
    }

    // Simulate API call
    setTimeout(() => {
      onSave(lineItem)
      setIsLoading(false)
      onClose()
    }, 500)
  }

  const handleGLCodeSelect = (code: string, description: string) => {
    setGlcode(code)
    setGlDescription(description)
    setErrors((prev) => ({ ...prev, glcode: false, glDescription: false }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!item) {
      toast.error("No line item selected")
      return
    }

    if (!glcode || !glDescription) {
      toast.error("GL Code and Description are required")
      return
    }

    if (!item.id) {
      toast.error("Line item ID is required")
      return
    }

    const updatedItem: LineItem = {
      id: item.id,
      glcode,
      glDescription,
      sku,
      description,
      quantity,
      price: Number(price),
      uom,
      unitNumber,
      non_taxable: nonTaxable
    }

    try {
      await onSave(updatedItem)
      onClose()
    } catch (error) {
      console.error('Error saving line item:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to save line item')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <AnimatePresence>
        <div className="bg-baackground rounded-lg shadow-lg max-w-2xl w-full relative overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">{item ? "Edit Line Item" : "Add Line Item"}</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* SKU */}
              <div>
                <label htmlFor="sku" className="block text-sm font-medium text-foreground mb-1">
                  SKU <span className="text-red-500">*</span>
                </label>
                <Input
                  id="sku"
                  type="text"
                  value={sku}
                  onChange={(e) => {
                    setSku(e.target.value)
                    setErrors((prev) => ({ ...prev, sku: false }))
                  }}
                  className={errors.sku ? "border-red-500" : ""}
                />
                {errors.sku && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    SKU is required
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-foreground mb-1">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => {
                    const value = Number.parseInt(e.target.value)
                    setQuantity(isNaN(value) ? 0 : value)
                    setErrors((prev) => ({ ...prev, quantity: false }))
                  }}
                  className={errors.quantity ? "border-red-500" : ""}
                />
                {errors.quantity && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Quantity must be at least 1
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-foreground mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <Input
                  id="description"
                  type="text"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    setErrors((prev) => ({ ...prev, description: false }))
                  }}
                  className={errors.description ? "border-red-500" : ""}
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Description is required
                  </p>
                )}
              </div>

              {/* UOM (Unit of Measure) */}
              <div>
                <label htmlFor="uom" className="block text-sm font-medium text-foreground mb-1">
                  UOM <span className="text-red-500">*</span>
                </label>
                <select
                  id="uom"
                  value={uom}
                  onChange={(e) => {
                    setUom(e.target.value)
                    setErrors((prev) => ({ ...prev, uom: false }))
                  }}
                  className={`w-full border ${
                    errors.uom ? "border-red-500" : "border-input"
                  } rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-background text-foreground`}
                >
                  <option value="EA">EA (Each)</option>
                  <option value="BOX">BOX</option>
                  <option value="CASE">CASE</option>
                  <option value="PACK">PACK</option>
                  <option value="SET">SET</option>
                  <option value="ROLL">ROLL</option>
                  <option value="PAIR">PAIR</option>
                  <option value="KIT">KIT</option>
                </select>
                {errors.uom && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    UOM is required
                  </p>
                )}
              </div>

              {/* Price */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-foreground mb-1">
                  Price <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value)
                      setErrors((prev) => ({ ...prev, price: false }))
                    }}
                    className={`pl-8 ${errors.price ? "border-red-500" : ""}`}
                  />
                </div>
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Price must be greater than 0
                  </p>
                )}
              </div>

              {/* GL Code */}
              <div>
                <label htmlFor="glcode" className="block text-sm font-medium text-foreground mb-1">
                  GL Code <span className="text-red-500">*</span>
                </label>
                <GLCodeSelector
                  onSelect={handleGLCodeSelect}
                  currentCode={glcode}
                  className={`w-full ${errors.glcode ? "border-red-500" : ""}`}
                />
                {errors.glcode && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    GL Code is required
                  </p>
                )}
              </div>

              {/* Unit # */}
              <div>
                <label htmlFor="unitNumber" className="block text-sm font-medium text-foreground mb-1">
                  Unit # 
                </label>
                <Input id="unitNumber" type="text" required value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} />
              </div>

              {/* Non-taxable checkbox */}
              <div className="col-span-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={nonTaxable}
                    onChange={(e) => setNonTaxable(e.target.checked)}
                    className="rounded border-input text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Non-taxable item</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleSave}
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
                  "Save Item"
                )}
              </Button>
            </div>
          </div>
        </div>
      </AnimatePresence>


    </div>
  )
}
