"use client"

  import { ProductCard } from "@/components/ai-search/product-card"
import { Product } from "@/types"

interface ProductSearchResultsProps {
  searchResults: {
    searchTerm?: string
    products?: Product[]
  }
  onAddToPO: (product: Product) => void
}

export function ProductSearchResults({ 
  searchResults, 
  onAddToPO
}: ProductSearchResultsProps) {

  if (searchResults.products && searchResults.products.length > 0) {
    return (
      <div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {searchResults.products.slice(0, 8).map((product: Product) => (
            <ProductCard
              key={product.sku}
              {...product}
              onAddToPO={() => onAddToPO(product)}
            />
          ))}
        </div>
      </div>
    )
  }
} 