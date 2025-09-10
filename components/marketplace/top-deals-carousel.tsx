"use client"

import { Product } from "@/types"
import { ChevronLeft, ChevronRight, Star, Truck, Trash2, Plus, Eye } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useState, useRef, useEffect } from "react"
import getLogo from "@/utils/get-vendor-logo"
import { usePOQuantity } from "@/hooks/use-po-quantity"
import { useRouter } from "next/navigation"
import { Banner } from "@/components/marketplace/banner"
import { ProductCard } from "@/components/marketplace/product-card"

interface TopDealsCarouselProps {
  products: Product[]
  onAddToPO: (product: Product) => void
  title?: string
}

export function TopDealsCarousel({ products, onAddToPO, title = "TOP DEALS" }: TopDealsCarouselProps) {
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)
  const { getCurrentQuantity, handleQuantityChange } = usePOQuantity()
  const router = useRouter()

  // Calculate savings based on sitewide discount (assuming 9% discount)
  const SITEWIDE_DISCOUNT = 0.09

  const productsWithSavings = products
    .map(product => ({
      ...product,
      savings: product.price * SITEWIDE_DISCOUNT,
      discountedPrice: product.price * (1 - SITEWIDE_DISCOUNT),
      discountPercentage: Math.round(SITEWIDE_DISCOUNT * 100)
    }))
    // Keep the order from the API - don't sort to preserve alternating pattern
    .slice(0, 12) // Take first 12 items in the order provided by API

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(amount / 100) // Convert cents to dollars
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget
    setShowLeftArrow(scrollLeft > 0)
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10)
  }

  const scrollTo = (direction: 'left' | 'right') => {
    const container = document.getElementById('top-deals-scroll-container')
    if (container) {
      const scrollAmount = 400 // Adjust based on your needs
      const newScrollLeft = direction === 'left'
        ? container.scrollLeft - scrollAmount
        : container.scrollLeft + scrollAmount

      container.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      })
    }
  }

  const handleProductClick = (product: Product) => {
    const vendorSlug = product.vendor?.toLowerCase().replace(/\s+/g, '-') || 'scout'
    router.push(`/marketplace/product/${vendorSlug}-${product.sku}`)
  }

  return (
    <div className="space-y-6 mb-8">
      {/* Modern Header Section */}
      <Banner type="top-deals" productCount={productsWithSavings.length} />
      
      <div className="relative group">
        {/* Navigation Arrows */}
        {showLeftArrow && (
          <Button
            onClick={() => scrollTo('left')}
            size="sm"
            variant="outline"
            className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/20 hover:bg-black/30 text-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}

        {showRightArrow && (
          <Button
            onClick={() => scrollTo('right')}
            size="sm"
            variant="outline"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/20 hover:bg-black/30 text-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        {/* Scrollable Container */}
        <div
          id="top-deals-scroll-container"
          className="flex gap-4 overflow-x-auto scrollbar-hide carousel-scroll px-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          onScroll={handleScroll}
        >
          {productsWithSavings.map((product) => (
            <div key={product.id} className="w-[224px] md:w-[256px] flex-shrink-0">
              <ProductCard
                id={product.id}
                sku={product.sku}
                name={product.name}
                price={Math.round(product.discountedPrice ?? product.price)}
                image={product.image}
                shippingInfo={product.shippingInfo || ""}
                orderFrequency={product.orderFrequency}
                uom={product.uom}
                vendor={product.vendor}
                stockStatus={product.stockStatus}
                stockLevel={product.stockLevel}
                rating={product.rating}
                onAddToPO={() => onAddToPO(product)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 