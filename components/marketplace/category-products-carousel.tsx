"use client"

import { Product } from "@/types"
import { ChevronLeft, ChevronRight, PlusIcon, Truck, Eye, Trash2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useState, useRef, useEffect } from "react"
import getLogo from "@/utils/get-vendor-logo"
import { Banner } from "@/components/marketplace/banner"
import { Rating } from "@/components/marketplace/rating"
import { usePOQuantity } from "@/hooks/use-po-quantity"
import { useRouter } from "next/navigation"
import { ProductCard } from "@/components/marketplace/product-card"


interface CategoryProductsCarouselProps {
  category: string
  products: Product[]
  onAddToPO: (product: Product) => void
  onViewAll: (category: string) => void
}

export function CategoryProductsCarousel({
  category,
  products,
  onAddToPO,
  onViewAll
}: CategoryProductsCarouselProps) {
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const { getCurrentQuantity, handleQuantityChange, setShowPOWidget, lineItems } = usePOQuantity()
  const router = useRouter()

  // Calculate savings with 9% discount
  const SAVINGS_DISCOUNT = 0.09 // 9% discount

  // Filter products by category and calculate savings
  const allCategoryProducts = products
    .filter(product => product.category === category)
    .map(product => ({
      ...product,
      savings: product.price * SAVINGS_DISCOUNT,
      discountedPrice: product.price * (1 - SAVINGS_DISCOUNT),
      discountPercentage: Math.round(SAVINGS_DISCOUNT * 100)
    }))

  // Get top 8 products for display
  const categoryProducts = allCategoryProducts.slice(0, 8)

  // Calculate max savings from the highest priced item in the category
  const maxSavings = allCategoryProducts.length > 0
    ? Math.max(...allCategoryProducts.map(p => p.savings))
    : 0

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(amount / 100) // Convert cents to dollars
  }

  // Update arrow visibility when products change
  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current
      const { scrollWidth, clientWidth } = container
      setShowLeftArrow(scrollWidth > clientWidth)
      setShowRightArrow(scrollWidth > clientWidth)
    }
  }, [categoryProducts])

  // Automatically show PO widget when there are items
  useEffect(() => {
    if (lineItems.length > 0) {
      setShowPOWidget(true)
    }
  }, [lineItems.length, setShowPOWidget])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget
    setShowLeftArrow(scrollWidth > clientWidth)
    setShowRightArrow(scrollWidth > clientWidth)
  }

  const scrollTo = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current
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



  if (categoryProducts.length === 0) {
    return null
  }

  return (
    <div className="space-y-4 mb-6">
      <Banner 
        type="category" 
        category={category} 
        onViewAll={() => onViewAll(category)} 
        maxSavings={formatCurrency(maxSavings)}
        productCount={allCategoryProducts.length}
      />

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
          className="flex gap-4 overflow-x-auto scrollbar-hide carousel-scroll px-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          onScroll={handleScroll}
          ref={scrollContainerRef}
        >
          {categoryProducts.map((product) => (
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