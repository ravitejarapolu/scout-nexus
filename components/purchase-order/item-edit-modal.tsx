"use client"

import { useState, useEffect } from "react"
import { X, Check, Search, Package, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"

interface Product {
  id: string
  name: string
  sku?: string
  price: number
  quantity: number
  image?: string
}

interface ItemEditModalProps {
  isOpen: boolean
  onClose: () => void
  item?: Product
  onSave: (item: Product) => void
  allProducts: any[]
}

export function ItemEditModal({ isOpen, onClose, item, onSave, allProducts }: ItemEditModalProps) {
  const [editedItem, setEditedItem] = useState<Product | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [price, setPrice] = useState("0")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (item) {
      setEditedItem(item)
      setQuantity(item.quantity)
      setPrice(item.price.toString())
      setSelectedProduct(allProducts.find((p) => p.id === item.id) || null)
    } else {
      setEditedItem(null)
      setQuantity(1)
      setPrice("0")
      setSelectedProduct(null)
    }
  }, [item, allProducts])

  // Filter products based on search term
  const filteredProducts = searchTerm
    ? allProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase())),
    )
    : allProducts

  const handleSelectProduct = (product: any) => {
    setSelectedProduct(product)
    setPrice(product.price.toString())
  }

  const handleSave = () => {
    // Validate
    if (!selectedProduct) {
      setError("Please select a product")
      return
    }

    if (quantity < 1) {
      setError("Quantity must be at least 1")
      return
    }

    if (Number.parseFloat(price) <= 0) {
      setError("Price must be greater than 0")
      return
    }

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const savedItem: Product = {
        id: selectedProduct.id,
        name: selectedProduct.name,
        sku: selectedProduct.sku,
        price: Number.parseFloat(price),
        quantity,
        image: selectedProduct.image,
      }

      onSave(savedItem)
      setIsLoading(false)
      onClose()
    }, 500)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <AnimatePresence>
        <div
          className="bg-white rounded-lg shadow-lg max-w-md w-full relative overflow-hidden"
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">{item ? "Edit Item" : "Add New Item"}</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* Product Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product <span className="text-red-500">*</span>
              </label>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  type="text"
                  placeholder="Search for products..."
                  className="pl-10 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md mb-4">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`p-3 border-b last:border-b-0 hover:bg-gray-50 cursor-pointer ${selectedProduct?.id === product.id ? "bg-blue-50" : ""
                      }`}
                    onClick={() => handleSelectProduct(product)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                        {product.image ? (
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            width={48}
                            height={48}
                            className="object-contain"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{product.name}</div>
                        {product.sku && <div className="text-sm text-gray-500">SKU: {product.sku}</div>}
                        <div className="text-sm font-medium">
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(product.price)}
                        </div>
                      </div>
                      {selectedProduct?.id === product.id && (
                        <div className="bg-blue-500 text-white rounded-full p-1">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </div>
                ))
                }
              </div>
            </div>

            {/* Quantity and Price */}
            {selectedProduct && (
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 h-10 w-10 flex items-center justify-center rounded-l-md border border-gray-300"
                      onClick={() => {
                        if (quantity > 1) {
                          setQuantity(quantity - 1)
                        }
                      }}
                    >
                      -
                    </button>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => {
                        const value = Number.parseInt(e.target.value)
                        if (!isNaN(value) && value > 0) {
                          setQuantity(value)
                        }
                      }}
                      className="rounded-none text-center border-l-0 border-r-0 h-10"
                    />
                    <button
                      type="button"
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 h-10 w-10 flex items-center justify-center rounded-r-md border border-gray-300"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="pl-8 w-full"
                    />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4 flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleSave}
                disabled={isLoading || !selectedProduct}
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
