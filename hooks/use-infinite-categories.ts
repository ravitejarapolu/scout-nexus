"use client"

import { useState, useEffect, useCallback } from 'react'

interface CategoryData {
  category: string
  count: number
  products: any[]
}

interface HomepageData {
  topDeals: any[]
  categories: CategoryData[]
  featuredProducts: any[]
  trendingProducts: any[]
  stats: {
    totalProducts: number
    totalCategories: number
    averagePrice: number
    totalSavings: number
    sitewideDiscount: number
    categoryDiscount: number
  }
  pagination: {
    currentPage: number
    totalPages: number
    totalCategories: number
    categoriesPerPage: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
}

export function useInfiniteCategories() {
  const [data, setData] = useState<HomepageData | null>(null)
  const [categories, setCategories] = useState<CategoryData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(true)

  const fetchCategories = useCallback(async (page: number, isInitial = false) => {
    try {
      if (isInitial) {
        setIsLoading(true)
      } else {
        setIsLoadingMore(true)
      }
      
      setError(null)

      const response = await fetch(`/api/marketplace/homepage?page=${page}&categoriesPerPage=4`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.statusText}`)
      }

      const result = await response.json()
      const newData: HomepageData = result.data

      if (isInitial) {
        // First load - set everything
        setData(newData)
        setCategories(newData.categories)
      } else {
        // Subsequent loads - append categories
        setCategories(prev => [...prev, ...newData.categories])
        // Update pagination info
        if (data) {
          setData(prev => prev ? {
            ...prev,
            pagination: newData.pagination
          } : null)
        }
      }

      setHasNextPage(newData.pagination.hasNextPage)
      setCurrentPage(newData.pagination.currentPage)

    } catch (err) {
      console.error('Error fetching categories:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch categories')
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }, [data])

  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasNextPage) {
      fetchCategories(currentPage + 1, false)
    }
  }, [currentPage, hasNextPage, isLoadingMore, fetchCategories])

  const refresh = useCallback(() => {
    setCategories([])
    setCurrentPage(1)
    setHasNextPage(true)
    fetchCategories(1, true)
  }, [fetchCategories])

  // Initial load
  useEffect(() => {
    fetchCategories(1, true)
  }, []) // Only run on mount

  return {
    data,
    categories,
    isLoading,
    isLoadingMore,
    error,
    hasNextPage,
    loadMore,
    refresh
  }
}
