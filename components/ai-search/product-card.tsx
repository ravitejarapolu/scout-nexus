"use client"
import { useState, useRef, useEffect } from "react"
import { Tag, Store, Star, Plus, Check, BarChart3, Loader2 } from "lucide-react"
import Image from "next/image"
import { useSavings } from "@/hooks/use-savings"
import { useProductComparison } from "@/contexts/product-comparison-context"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"

import getLogo from "@/utils/get-vendor-logo"

export interface ProductCardProps {
  id: string
  sku: string
  name: string
  price: number
  image: string
  shippingInfo: string
  orderFrequency?: string
  uom?: string
  vendor?: string
  stockStatus?: string
  stockLevel?: number | null
  colors?: string[]
  rating?: number
  onAddToPO: (product: {
    id: string
    sku: string
    name: string
    price: number
    image: string
    shippingInfo: string
    orderFrequency?: string
    uom?: string
    vendor?: string
    stockStatus?: string
    stockLevel?: number | null
    rating?: number
    category?: string
  }) => void
  variant?: "normal" | "frequently-purchased"
}

export function ProductCard({
  id,
  name,
  sku,
  vendor,
  price,
  image,
  shippingInfo,
  orderFrequency,
  onAddToPO,
  variant = "normal",
  stockStatus,
  stockLevel,
  rating,
  uom,
}: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false)
  const router = useRouter()
  const { setComparisonData } = useProductComparison()
  const { isPublicViewActive } = useAuth()
  
  const displayPrice = price / 100 // Convert from cents to dollars for display
  const cardClasses = "bg-white dark:bg-slate-900 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col"

  const imageContainerWidth = 240 // Intrinsic width for placeholder/aspect ratio guide
  const imageContainerHeight = 180 // Intrinsic height for placeholder/aspect ratio guide (4:3)
  const { savingsPercentage } = useSavings()

  const handleAddToPO = () => {
    // Pass the complete product object instead of just the ID
    onAddToPO({
      id,
      sku,
      name,
      price: price, // Pass original price in cents
      image,
      shippingInfo,
      orderFrequency,
      uom,
      vendor,
      stockStatus,
      stockLevel,
      rating,
      category: "General" // Default category
    })
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 500) // Reset after 2 seconds
  }

  const handleCompareProduct = () => {
    // Set product data in context
    setComparisonData({
      productId: id || '',
      sku: sku || '',
      name: name || '',
      price: price || 0,
      vendor: vendor || '',
      uom: uom || '',
      shippingInfo: shippingInfo || '',
      orderFrequency: orderFrequency || '',
      stockStatus: stockStatus || '',
      stockLevel: stockLevel || null,
      rating: rating || 0,
      image: image || '',
      category: "General" // Default category
    })

    // Navigate to AI search page without parameters
    router.push('/ai-search')
  }

  // Generate star rating display
  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />)
    }

    // Half star
    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative">
          <Star className="h-3.5 w-3.5 text-gray-300" />
          <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          </div>
        </div>,
      )
    }

    // Empty stars
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-3.5 w-3.5 text-gray-300" />)
    }

    return stars
  }

  const buttonText = isPublicViewActive ? "Add to Cart" : "Add to PO"
  const addedText = isPublicViewActive ? "Added" : "Added"


  let stockStatusText = "In Stock"
  let stockStatusColor = "text-green-600"
  let stockIconColorClass = "text-green-600"
  if (stockStatus === "L") {
    stockStatusText = `Limited Stock${typeof stockLevel === "number" ? ` (${stockLevel} unit${stockLevel === 1 ? "" : "s"})` : ""}`
    stockStatusColor = "text-yellow-600"
    stockIconColorClass = "text-yellow-600"
  } else if (stockStatus === "O") {
    stockStatusText = "Out of Stock"
    stockStatusColor = "text-red-600"
    stockIconColorClass = "text-red-600"
  } else if (stockStatus === "A") {
    stockStatusText = "Available In Store"
    stockStatusColor = "text-blue-600"
    stockIconColorClass = "text-blue-600"
  } else if (stockStatus === "I") {
    stockStatusText = "In Stock"
    stockStatusColor = "text-green-600"
    stockIconColorClass = "text-green-600"
  }

  return (
    <motion.div 
      className={cardClasses}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <div className="p-4 flex-grow">
        <motion.div 
          className="aspect-[4/3] rounded-lg bg-white dark:bg-slate-900 mb-3 overflow-hidden relative"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <Image
            className="w-full h-full object-contain"
            src={image || `/placeholder.svg?width=${imageContainerWidth}&height=${imageContainerHeight}&query=product`}
            alt={name || "Product image"}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </motion.div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <motion.span 
              className="text-xs text-gray-500 dark:text-white truncate flex items-center gap-1"
              transition={{ duration: 0.2 }}
              >
                <img src={getLogo(vendor || "Scout")} alt={vendor || "Scout"} className="w-4 h-4 object-contain" />
                {vendor || "Scout Purchasing Program"}
            </motion.span>
            <motion.div 
              className="flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
            >
              <motion.span 
                className="w-1.5 h-1.5 bg-green-500 rounded-full"
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.8, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <span className="text-xs text-green-600">Live Price</span>
            </motion.div>
          </div>
          <motion.h3 
            className="font-medium text-base truncate"
            transition={{ duration: 0.2 }}          
          >
            {name}
          </motion.h3>
          <div className="text-xs text-gray-500 dark:text-white">
            SKU: {sku}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold text-green-600 flex items-center dark:text-green-400">
                Scout Price
                <Tag className="ml-1 h-3.5 w-3.5 text-green-600" />
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(displayPrice || 0)}
              </span>
            </div>
            {rating && rating > 0 && (
              <div className="flex items-center">
                {renderStars(rating)}
                <span className="ml-1 text-xs text-gray-500 dark:text-white">({rating})</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400 dark:text-white åline-through text-sm">
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
                  Math.round((displayPrice || 0) / 0.91),
                )}
              </span>
              <span className="text-xs text-green-700 font-semibold dark:text-green-500 dark:bg-transparent rounded px-1.5 py-0.5">
                {savingsPercentage}% Savings
              </span>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 text-xs ${stockStatusColor} dark:text-white`}>
            <Store className={stockIconColorClass} size={14} />
            <span>{stockStatusText}</span>
          </div>
          {shippingInfo && (
            <div className="text-xs text-gray-500 dark:text-white">
               {shippingInfo}
            </div>
          )}
        </div>
      </div>
      <div className="px-4 pb-4 pt-2 space-y-2">
        <div className="flex gap-2">
          <motion.div
            className="flex-1"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Button
              className={`w-full py-2 text-sm transition-all duration-300 hover:bg-opacity-90 bg-primary relative overflow-hidden`}
              onClick={handleAddToPO}
              disabled={isAdded || stockStatus === "O"}
            >
              <motion.div
                className="absolute inset-0 bg-green-600"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: isAdded ? 1 : 0, opacity: isAdded ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
              <div className="relative z-50 flex items-center justify-center gap-2">
                <AnimatePresence mode="wait">
                  {isAdded ? (
                    <motion.div
                      key="check"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="text-white"
                    >
                      <Check className="h-4 w-4 stroke-[3] text-white" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="plus"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="text-white"
                    >
                      <Plus className="h-4 w-4 stroke-[3] text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.span
                  className="text-white"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {isAdded ? addedText : buttonText}
                </motion.span>
              </div>
            </Button>
          </motion.div>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                className="z-index-10"
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCompareProduct}
                  className="px-3 py-2"
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </motion.div>
            </TooltipTrigger>
            <TooltipContent side="top">
              <div className="text-sm">AI Insights</div>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </motion.div>
  )
}
