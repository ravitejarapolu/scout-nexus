"use client"

import { useState, useEffect } from "react"
import { Search, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "./product-card"
import { ProductCardSkeleton } from "./product-card-skeleton"
import { useFilters } from "@/hooks/use-filters"
import { useInfiniteProducts } from "@/hooks/use-infinite-products"
import { useIntersectionObserver } from "@/hooks/use-intersection-observer"
import type { Product } from "@/types"


interface ProductGridProps {
  products: Product[]
  isLoading?: boolean
  viewMode?: "grid" | "list"
  onAddToPO?: (product: Product) => void
  maxItems?: number
  useInfiniteScroll?: boolean
}

const ITEMS_PER_PAGE = 12

export function ProductGrid({ 
  products,
  isLoading = false,
  viewMode = "grid",
  onAddToPO,
  maxItems,
  useInfiniteScroll = true
}: ProductGridProps) {
  const { sortOrder } = useFilters()

  // Use infinite scroll hook when enabled and no maxItems limit
  const {
    displayedProducts,
    hasNextPage,
    isLoadingMore,
    loadMore,
    totalProducts
  } = useInfiniteProducts({
    products,
    itemsPerPage: ITEMS_PER_PAGE,
    sortOrder
  })

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef } = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: '200px',
    onIntersect: () => {
      if (useInfiniteScroll && !maxItems && hasNextPage && !isLoadingMore) {
        loadMore()
      }
    }
  })

  // For components with maxItems (like homepage carousels), use traditional slicing
  const itemsToDisplay = maxItems 
    ? products.slice(0, maxItems)
    : displayedProducts

  if (isLoading) {
    return (
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 ${viewMode === "list" ? "!grid-cols-1" : ""}`}
      >
        {Array.from({ length: maxItems || ITEMS_PER_PAGE }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    )
  }



  return (
    <div className="space-y-6">
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 ${viewMode === "list" ? "!grid-cols-1" : ""}`}
      >
        {itemsToDisplay.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            sku={product.sku}
            name={product.name}
            price={product.price}
            image={product.image}
            shippingInfo={product.shippingInfo}
            orderFrequency={product.orderFrequency}
            uom={product.uom}
            vendor={product.vendor}
            stockStatus={product.stockStatus}
            stockLevel={product.stockLevel}
            colors={product.colors}
            rating={product.rating}
            onAddToPO={onAddToPO || (() => {})}
          />
        ))}
      </div>

      {/* Infinite scroll loading states */}
      {useInfiniteScroll && !maxItems && (
        <>
          {/* Loading more products */}
          {isLoadingMore && (
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 ${viewMode === "list" ? "!grid-cols-1" : ""}`}>
              {Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSkeleton key={`loading-${index}`} />
              ))}
            </div>
          )}

          {/* Intersection observer target */}
          {hasNextPage && (
            <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading more products...
              </div>
            </div>
          )}

          {/* End of results message */}
          {!hasNextPage && itemsToDisplay.length > 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                You've seen all {totalProducts} products!
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
