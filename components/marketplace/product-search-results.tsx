"use client"

import { Banner } from "./banner"
import { ProductGrid } from "./product-grid"
import type { Product } from "@/types"

interface ProductSearchResultsProps {
  products: Product[]
  onAddToPO: (product: Product) => void
  isLoading?: boolean
}

export function ProductSearchResults({ products, onAddToPO, isLoading = false }: ProductSearchResultsProps) {
  return (
    <div className="space-y-8">
      <Banner type="scout-exclusive" />
      <ProductGrid
        products={products}
        isLoading={isLoading}
        viewMode="grid"
        onAddToPO={onAddToPO}
        useInfiniteScroll={true}
      />
    </div>
  )
} 