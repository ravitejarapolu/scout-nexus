"use client"
import { useState, useRef, useEffect } from "react"
import { Tag, Store, Star, Plus, Loader2, Minus, Eye, Truck } from "lucide-react"
import Image from "next/image"
import { useSavings } from "@/hooks/use-savings"
import { useAuth } from "@/hooks/use-auth"
import { usePOQuantity } from "@/hooks/use-po-quantity"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { createPortal } from "react-dom"

import getLogo from "@/utils/get-vendor-logo"
import React from "react"

function generateFergusonUrl(sku: string): string {
  return `https://www.ferguson.com/product/_/R-${sku}`;
}

// Helper function to generate a random shipping confidence percentage
function generateShippingConfidence(): number {
  // Generate percentages between 75-95% for realistic shipping confidence
  return Math.floor(Math.random() * 21) + 75; // 75-95%
}

// Helper function to parse shipping days from shipping info text
function parseShippingDays(shippingInfo: string): number | null {
  const match = shippingInfo.match(/(\d+)\s*days?/i);
  return match ? parseInt(match[1], 10) : null;
}

// Helper function to get color based on confidence percentage
function getConfidenceColor(percentage: number): string {
  if (percentage >= 90) return "text-green-600 dark:text-green-400";
  if (percentage >= 80) return "text-blue-600 dark:text-blue-400";
  if (percentage >= 70) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

// Helper function to get progress bar color classes based on confidence percentage
function getProgressBarColor(percentage: number): string {
  if (percentage >= 90) return "bg-green-500";
  if (percentage >= 80) return "bg-blue-500";
  if (percentage >= 70) return "bg-yellow-500";
  return "bg-red-500";
}

// Helper function to generate realistic timestamps
function generateTimestamp(): string {
  const timestamps = [
    "2 hours ago",
    "4 hours ago",
    "6 hours ago",
    "8 hours ago",
    "12 hours ago",
    "1 day ago"
  ];
  return timestamps[Math.floor(Math.random() * timestamps.length)];
}

export interface ProductCardProps {
  id: string
  sku: string
  name: string
  price: number // price in cents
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
}

// Circular Progress Component
const CircularProgress = React.memo(function CircularProgress({
  percentage,
  size = 45,
  strokeWidth = 3,
  color = "text-blue-500"
}: {
  percentage: number
  size?: number
  strokeWidth?: number
  color?: string
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Get the actual color value from the class
  const getStrokeColor = (colorClass: string) => {
    if (colorClass.includes('green')) return '#10b981'; // green-500
    if (colorClass.includes('blue')) return '#3b82f6'; // blue-500
    if (colorClass.includes('yellow')) return '#f59e0b'; // yellow-500
    if (colorClass.includes('red')) return '#ef4444'; // red-500
    return '#3b82f6'; // default blue
  };

  const strokeColor = getStrokeColor(color);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-gray-200 dark:text-gray-700"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-medium ${color}`}>
          {percentage}%
        </span>
      </div>
    </div>
  );
});

const ShippingConfidenceDisplay = React.memo(function ShippingConfidenceDisplay({
  shippingInfo
}: {
  shippingInfo: string
}) {
  const [confidence] = React.useState(() => generateShippingConfidence());
  const shippingDays = parseShippingDays(shippingInfo);
  const confidenceColor = getConfidenceColor(confidence);
  const progressBarColor = getProgressBarColor(confidence);

  if (!shippingDays) {
    // Fallback to original display if we can't parse days
    return (
      <div className="text-xs text-gray-500 dark:text-gray-400">
        {shippingInfo}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 flex-1">
        <span className={`text-sm font-medium `}>
          <span className={`text-2xl font-bold ${confidenceColor}`}>{confidence}%</span>
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
            ships in {shippingDays} day{shippingDays !== 1 ? 's' : ''}
          </span>
        </span>
      </div>
    </div>
  );
});

const QuantityControls = React.memo(function QuantityControls({
  product,
  getCurrentQuantity,
  handleQuantityChange,
  onPrimaryAction,
}: {
  product: any
  getCurrentQuantity: (p: any) => number
  handleQuantityChange: (p: any, q: number) => void
  onPrimaryAction: (e?: React.MouseEvent<HTMLButtonElement>, skipAddToPO?: boolean) => void
}) {
  const qty = getCurrentQuantity(product)
  return (
    <div className="flex-1">
      {qty === 0 ? (
        <motion.div
          className="flex-1"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Button
            className="w-full h-10 text-sm transition-all duration-300 hover:bg-opacity-90 bg-primary"
            onClick={(e) => onPrimaryAction(e)}
          >
            <div className="flex items-center justify-center gap-2">
              <Plus className="h-4 w-4" />
              <span className="text-white">Add to PO</span>
            </div>
          </Button>
        </motion.div>
      ) : (
        <div className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shadow-md flex items-center justify-between px-4 h-10">
          <Button
            onClick={() => handleQuantityChange(product, Math.max(0, qty - 1))}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-primary-foreground hover:bg-primary/20 hover:text-primary-foreground rounded-full"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="text-base font-semibold min-w-[3rem] text-center text-primary-foreground">
            {qty} ct
          </span>
          <Button
            onClick={(e) => {
              handleQuantityChange(product, qty + 1)
              // Trigger animation on every add
              onPrimaryAction(e, true)
            }}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-primary-foreground hover:bg-primary/20 hover:text-primary-foreground rounded-full"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
})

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
  stockStatus,
  stockLevel,
  rating,
  uom,
}: ProductCardProps) {
  const router = useRouter()
  const { isPublicViewActive } = useAuth()
  const { getCurrentQuantity, handleQuantityChange, setShowPOWidget } = usePOQuantity()

  const displayPrice = price
  const cardClasses = "bg-white dark:bg-slate-900 rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-lg transition-shadow duration-300"

  const imageContainerWidth = 240 // Intrinsic width for placeholder/aspect ratio guide
  const imageContainerHeight = 180 // Intrinsic height for placeholder/aspect ratio guide (4:3)


  const addBtnRef = useRef<HTMLButtonElement | null>(null)
  const [isFlying, setIsFlying] = useState(false)
  const [flyFrom, setFlyFrom] = useState<{ x: number; y: number } | null>(null)
  const [flyTo, setFlyTo] = useState<{ x: number; y: number } | null>(null)

  const launchFlyToCart = () => {
    try {
      const rect = addBtnRef.current?.getBoundingClientRect()
      if (!rect) {
        console.log('No button rect found')
        return
      }
      const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      // Target: bottom-right corner / FAB position if available
      let endX: number, endY: number
      const target = document.getElementById('po-widget-fab')
      if (target) {
        const tRect = target.getBoundingClientRect()
        // Target the center of the cart icon in the widget
        endX = tRect.left + 45 // Offset to cart icon position
        endY = tRect.top + tRect.height / 2
      } else {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 0
        const vh = typeof window !== 'undefined' ? window.innerHeight : 0
        endX = Math.max(0, vw - 100)
        endY = Math.max(0, vh - 100)
      }
      console.log('Flying from', start, 'to', { x: endX, y: endY })
      setFlyFrom(start)
      setFlyTo({ x: endX, y: endY })
      setIsFlying(true)
    } catch (error) {
      console.error('Error launching fly animation:', error)
    }
  }

  const handleAddToPO = () => {
    // Pass the complete product object instead of just the ID
    onAddToPO({
      id,
      sku,
      name,
      price,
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
    setShowPOWidget(true)
  }

  const handleAddWithAnimation = (e?: React.MouseEvent<HTMLButtonElement>, skipAddToPO?: boolean) => {
    // Only add to PO if this is the initial add (not from quantity controls)
    if (!skipAddToPO) {
      handleAddToPO()
    }

    // Launch animation with event coordinates if available
    if (e && typeof window !== 'undefined') {
      const start = { x: e.clientX, y: e.clientY }
      let endX: number, endY: number
      const target = document.getElementById('po-widget-fab')
      if (target) {
        const tRect = target.getBoundingClientRect()
        endX = tRect.left + 45
        endY = tRect.top + tRect.height / 2
      } else {
        const vw = window.innerWidth
        const vh = window.innerHeight
        endX = Math.max(0, vw - 100)
        endY = Math.max(0, vh - 100)
      }
      console.log('Flying from click:', start, 'to', { x: endX, y: endY })
      setFlyFrom(start)
      setFlyTo({ x: endX, y: endY })
      setIsFlying(true)
    } else {
      // Fallback to button ref
      setTimeout(() => {
        launchFlyToCart()
      }, 50)
    }
  }


  const handleImageClick = () => {
    router.push(`/marketplace/product/${vendor?.toLowerCase().replace(/\s+/g, '-')}-${sku}`)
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
      whileHover={{ 
        y: -8,
        scale: 1.02,
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 25 
        }
      }}
      transition={{ 
        duration: 0.3,
        ease: "easeOut"
      }}
    >
      <div className="p-4 flex-grow">
        <motion.div
          className="aspect-[4/3] rounded-lg bg-gray-50 dark:bg-slate-800 mb-4 overflow-hidden relative cursor-pointer"
          whileHover={{ scale: 1.05 }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 20,
            mass: 0.8
          }}
          onClick={handleImageClick}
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

          <motion.h3
            className="font-bold text-base cursor-pointer hover:text-primary dark:hover:text-primary transition-colors leading-5 h-[60px]"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              const vendorSlug = vendor?.toLowerCase().replace(/\s+/g, '-') || 'scout'
              router.push(`/marketplace/product/${vendorSlug}-${sku}`)
            }}
          >
            {name}
          </motion.h3>
          {/* Minimal Vendor Section */}
          <div className="flex items-center gap-1.5 mb-3">
            <Avatar className="h-4 w-4 p-0 dark:border-gray-600" rounded>
              <AvatarImage
                className="w-full h-full object-contain"
                src={getLogo(vendor || "Scout")}
                alt={vendor || "Scout"}
              />
              <AvatarFallback className="bg-gray-100 text-gray-500 text-xs font-medium">
                {(vendor || "Scout").substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-gray-500 dark:text-gray-500 truncate">
              {vendor || "Scout"} • SKU: {sku}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Scout Price</span>
                <span className="text-2xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-green-600" />
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(displayPrice / 100 || 0)}
                </span>
              </div>
            </div>
            {/* <div className="flex items-center gap-1.5">
              {(() => {
                const scoutPrice = displayPrice / 100 || 0
                const originalPrice = scoutPrice / (1 - (savingsPercentage / 100))
                const savings = originalPrice - scoutPrice
                
                return (
                  <>
                    <span className="text-gray-400 dark:text-white line-through text-sm">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(originalPrice)}
                    </span>
                    <span className="text-xs text-green-700 font-semibold dark:text-green-500 dark:bg-transparent rounded px-1.5 py-0.5">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(savings)} Savings
                    </span>
                  </>
                )
              })()}
            </div> */}
            {/* {rating && rating > 0 && (
              <div className="flex items-center">
                {renderStars(rating)}
                <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">({rating})</span>
              </div>
            )} */}
          </div>

          {shippingInfo && (
            <ShippingConfidenceDisplay shippingInfo={shippingInfo} />
          )}
          <div className={`flex items-center gap-1.5 text-xs ${stockStatusColor} dark:text-white`}>
            <Store className={stockIconColorClass} size={14} />
            <span>{stockStatusText}</span>
          </div>
        </div>
      </div>
      <div className="px-4 pb-4 pt-2 bg-gray-50/50 dark:bg-gray-800/30">
        <div className="flex gap-2">
          {getCurrentQuantity({ id, sku, name, price, image, shippingInfo, orderFrequency, uom, vendor, stockStatus, stockLevel, rating, category: "General" }) === 0 ? (
            <motion.div
              className="flex-1"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                ref={addBtnRef}
                className="w-full h-10 text-sm transition-all duration-300 hover:bg-opacity-90 bg-primary"
                onClick={(e) => handleAddWithAnimation(e)}
                disabled={stockStatus === "O"}
              >
                <div className="flex items-center justify-center gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="text-white">
                    {isPublicViewActive ? "Add to Cart" : "Add to PO"}
                  </span>
                </div>
              </Button>
            </motion.div>
          ) : (
            <QuantityControls
              product={{ id, sku, name, price, image, shippingInfo, orderFrequency, uom, vendor, stockStatus, stockLevel, rating, category: "General" }}
              getCurrentQuantity={getCurrentQuantity}
              handleQuantityChange={handleQuantityChange}
              onPrimaryAction={handleAddWithAnimation}
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}

