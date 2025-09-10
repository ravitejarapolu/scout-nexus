"use client"

import { Banner } from "./banner"
import { TopDealsCarousel } from "./top-deals-carousel"
import { CategoryIconsCarousel } from "./category-icons-carousel"
import { CategoryProductsCarousel } from "./category-products-carousel"
import { CategoryCarouselSkeleton } from "./category-carousel-skeleton"
import { Product } from "@/types"
import { useRouter } from "next/navigation"
import { useInfiniteCategories } from "@/hooks/use-infinite-categories"
import { useIntersectionObserver } from "@/hooks/use-intersection-observer"

interface MarketplaceHomePageProps {
  onAddToPO: (product: Product) => void
}

export function MarketplaceHomePage({ onAddToPO }: MarketplaceHomePageProps) {
  const router = useRouter()
  
  // Use infinite scroll hook for categories
  const {
    data: homepageData,
    categories,
    isLoading,
    isLoadingMore,
    error,
    hasNextPage,
    loadMore
  } = useInfiniteCategories()

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef } = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: '200px',
    onIntersect: () => {
      if (hasNextPage && !isLoadingMore) {
        loadMore()
      }
    }
  })

  const handleCategorySelect = (category: string) => {
    // Navigate to search results with category filter
    const params = new URLSearchParams()
    params.set('category', category)
    router.push(`/marketplace?${params.toString()}`)
  }

  const handleViewAll = (category: string) => {
    // Navigate to search results with category filter
    const params = new URLSearchParams()
    params.set('category', category)
    router.push(`/marketplace?${params.toString()}`)
  }

  if (isLoading && categories.length === 0) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error && categories.length === 0) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8">
          <p className="text-red-600">Failed to load marketplace data. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-8">
        {/* Category Icons Carousel - only show on initial load */}
        {homepageData?.topDeals && homepageData.topDeals.length > 0 && (
          <CategoryIconsCarousel
            products={homepageData.topDeals}
            onCategorySelect={handleCategorySelect}
          />
        )}
      </div>
      
      <div className="space-y-8 p-8">
        {/* Top Deals - only show on initial load */}
        {homepageData?.topDeals && homepageData.topDeals.length > 0 && (
          <TopDealsCarousel
            products={homepageData.topDeals}
            onAddToPO={onAddToPO}
            title="TOP DEALS"
          />
        )}
        
        {/* Infinite scroll categories */}
        {categories.map((categoryData) => (
          <CategoryProductsCarousel
            key={categoryData.category}
            category={categoryData.category}
            products={categoryData.products}
            onAddToPO={onAddToPO}
            onViewAll={handleViewAll}
          />
        ))}
        
        {/* Loading more categories */}
        {isLoadingMore && (
          <div className="space-y-8">
            {Array.from({ length: 2 }).map((_, index) => (
              <CategoryCarouselSkeleton key={`skeleton-${index}`} />
            ))}
          </div>
        )}
        
        {/* Intersection observer target */}
        {hasNextPage && (
          <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
            <div className="text-sm text-gray-500">Loading more categories...</div>
          </div>
        )}
        
        {/* End of categories message */}
        {!hasNextPage && categories.length > 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">You've reached the end of all categories!</p>
          </div>
        )}
      </div>
    </>
  )
} 