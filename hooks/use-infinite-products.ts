"use client"

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Product } from '@/types'

interface UseInfiniteProductsProps {
  products: Product[]
  itemsPerPage?: number
  sortOrder?: string
}

export function useInfiniteProducts({ 
  products, 
  itemsPerPage = 12, 
  sortOrder 
}: UseInfiniteProductsProps) {
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // Memoize sorted products to avoid unnecessary recalculations
  const sortedProducts = useMemo(() => {
    const newProducts = [...products]
    
    // Apply sorting
    newProducts.sort((a, b) => {
      switch (sortOrder) {
        case "price-low-high":
          return (a.price ?? 0) - (b.price ?? 0)
        case "price-high-low":
          return (b.price ?? 0) - (a.price ?? 0)
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "")
        case "name-desc":
          return (b.name || "").localeCompare(a.name || "")
        default:
          return 0
      }
    })

    return newProducts
  }, [products, sortOrder])

  // Calculate if there are more items to load
  const hasNextPage = displayedProducts.length < sortedProducts.length
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage)

  // Load more products
  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasNextPage) return

    setIsLoadingMore(true)

    // Simulate loading delay for better UX
    setTimeout(() => {
      const nextPage = currentPage + 1
      const startIndex = 0
      const endIndex = nextPage * itemsPerPage
      
      const newDisplayedProducts = sortedProducts.slice(startIndex, endIndex)
      setDisplayedProducts(newDisplayedProducts)
      setCurrentPage(nextPage)
      setIsLoadingMore(false)
    }, 300) // Small delay to show loading state
  }, [currentPage, itemsPerPage, sortedProducts, isLoadingMore, hasNextPage])

  // Reset when products or sort order changes
  useEffect(() => {
    setCurrentPage(1)
    const initialProducts = sortedProducts.slice(0, itemsPerPage)
    setDisplayedProducts(initialProducts)
  }, [sortedProducts, itemsPerPage])

  // Reset loading state when products change
  useEffect(() => {
    setIsLoadingMore(false)
  }, [products])

  return {
    displayedProducts,
    hasNextPage,
    isLoadingMore,
    loadMore,
    totalProducts: sortedProducts.length,
    currentPage,
    totalPages
  }
}
