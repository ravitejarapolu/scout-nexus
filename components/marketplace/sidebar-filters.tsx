"use client"

import React, { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { useFilters } from "@/hooks/use-filters"
import { useRouter } from "next/navigation"
import type { Product } from "@/types"

interface FacetItem {
  label: string
  value: string
  count: number
}

interface PriceRangeFacet {
  label: string
  value: string
  min: number
  max: number
  count: number
}

interface SidebarFiltersProps {
  searchResults: Product[]
  availableFilters: {
    brands: FacetItem[]
    categories: FacetItem[]
    vendors: FacetItem[]
    priceRanges: PriceRangeFacet[]
    availability: FacetItem[]
  }
}

export function SidebarFilters({ searchResults, availableFilters }: SidebarFiltersProps) {
  const router = useRouter()
  const {
    searchTerm,
    selectedCategory,
    setSelectedCategory,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    selectedVendor,
    setSelectedVendor,
    selectedBrands,
    setSelectedBrands,
    toggleBrand,
    executeSearch,
    executeSearchWithFilters,
    isSearching,
  } = useFilters()

  // Calculate dynamic price range from search results
  const calculatePriceRange = () => {
    if (!searchResults || searchResults.length === 0) {
      return { min: 0, max: 5000 } // Default fallback
    }
    
    // Convert prices from cents to dollars
    const prices = searchResults
      .map(product => product.price / 100) // Convert cents to dollars
      .filter(price => price > 0) // Filter out invalid prices
    
    if (prices.length === 0) {
      return { min: 0, max: 5000 } // Default fallback
    }
    
    const minPrice = Math.floor(Math.min(...prices))
    const maxPrice = Math.ceil(Math.max(...prices))
    
    // Add some padding to make the slider more usable
    const padding = Math.max(50, (maxPrice - minPrice) * 0.1)
    
    return {
      min: Math.max(0, minPrice - padding),
      max: maxPrice + padding
    }
  }

  const dynamicPriceRange = calculatePriceRange()

  // Local state for pending filter changes (not yet applied)
  const [pendingBrands, setPendingBrands] = useState<string[]>(selectedBrands)
  
  // Convert string price values to numbers for the slider, with dynamic defaults
  const currentMinPrice = minPrice ? parseFloat(minPrice) : dynamicPriceRange.min
  const currentMaxPrice = maxPrice ? parseFloat(maxPrice) : dynamicPriceRange.max
  const [pendingPriceRange, setPendingPriceRange] = useState<number[]>([currentMinPrice, currentMaxPrice])

  // Sync pending state when actual filter values change or search results change
  useEffect(() => {
    setPendingBrands(selectedBrands)
    const newMinPrice = minPrice ? parseFloat(minPrice) : dynamicPriceRange.min
    const newMaxPrice = maxPrice ? parseFloat(maxPrice) : dynamicPriceRange.max
    setPendingPriceRange([newMinPrice, newMaxPrice])
  }, [selectedBrands, minPrice, maxPrice, dynamicPriceRange.min, dynamicPriceRange.max])

  // Note: Removed useEffect that cleared pending filters to keep brand list persistent

  const handleClearFilters = () => {
    setSelectedCategory("All")
    setMinPrice("")
    setMaxPrice("")
    setSelectedVendor("All")
    setSelectedBrands([])
    setPendingBrands([])
    setPendingPriceRange([dynamicPriceRange.min, dynamicPriceRange.max])
    
    // Navigate to marketplace with search term preserved and sort=Default
    if (searchTerm) {
      router.push(`/marketplace?q=${encodeURIComponent(searchTerm)}&sort=Default`)
    } else {
      router.push("/marketplace?sort=Default")
    }
  }

  const handleApplyFilters = () => {
    const [minVal, maxVal] = pendingPriceRange
    console.log('📝 Applying filters:', { 
      pendingBrands, 
      pendingPriceRange,
      minVal,
      maxVal,
      currentBrands: selectedBrands,
      currentMinPrice: minPrice,
      currentMaxPrice: maxPrice
    })
    
    // Use the new executeSearchWithFilters to apply filters directly
    executeSearchWithFilters({
      brands: pendingBrands,
      minPrice: minVal > dynamicPriceRange.min ? minVal.toString() : "",
      maxPrice: maxVal < dynamicPriceRange.max ? maxVal.toString() : ""
    })
  }

  // Function to toggle brand in pending state
  const togglePendingBrand = (brand: string) => {
    setPendingBrands(prev => {
      if (prev.includes(brand)) {
        return prev.filter(b => b !== brand)
      } else {
        return [...prev, brand]
      }
    })
  }

  // Check if any filters are currently applied
  const hasActiveFilters = () => {
    const hasCategory = selectedCategory && selectedCategory !== "All"
    const hasVendor = selectedVendor && selectedVendor !== "All"
    const hasBrands = selectedBrands && selectedBrands.length > 0
    const hasPriceRange = (minPrice && minPrice !== "") || (maxPrice && maxPrice !== "")
    
    return hasCategory || hasVendor || hasBrands || hasPriceRange
  }

  // Provide safe defaults for availableFilters
  const safeFilters = {
    brands: availableFilters?.brands || [],
    categories: availableFilters?.categories || [],
    vendors: availableFilters?.vendors || [],
    priceRanges: availableFilters?.priceRanges || [],
    availability: availableFilters?.availability || []
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 sticky top-4 max-h-[calc(100vh-2rem)] flex flex-col">
      {/* Filter Results Header - Always visible */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Filter Results</h2>
          {hasActiveFilters() && (
            <button
              onClick={handleClearFilters}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Clear
            </button>
          )}
        </div>
      </div>
      
      {/* Scrollable Filter Content */}
      <div className="p-4 overflow-y-auto flex-1">

      {/* Availability Section */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">Availability</h3>
        <div className="flex items-center space-x-2">
          <input type="checkbox" id="in-store-pickup" className="rounded" />
          <label htmlFor="in-store-pickup" className="text-sm text-gray-700 dark:text-gray-300">
            In Store Pickup
          </label>
        </div>
      </div>

      {/* Brand Section */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">Brand</h3>
        <div className="mb-3">
          <input
            type="text"
            placeholder="Search Brand"
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700"
          />
        </div>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {safeFilters.brands.slice(0, 6).map((brand) => (
            <div key={brand.value} className="flex items-center space-x-2">
              <input 
                type="checkbox"
                id={`brand-${brand.value}`}
                checked={pendingBrands.includes(brand.value)}
                onChange={() => togglePendingBrand(brand.value)}
                className="rounded"
              />
              <label htmlFor={`brand-${brand.value}`} className="text-sm text-gray-700 dark:text-gray-300 truncate">
                {brand.label} {brand.count > 0 && (
                  <span className="text-xs text-gray-500">({brand.count})</span>
                )}
              </label>
            </div>
          ))}
          {safeFilters.brands.length > 6 && (
            <button className="text-xs text-blue-600 hover:text-blue-700">
              + Show More
            </button>
          )}
          {safeFilters.brands.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">No brands found</p>
          )}
        </div>
      </div>

      {/* Price Range Section */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">Price Range</h3>
        
        {/* Price Range Display */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(pendingPriceRange[0])}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(pendingPriceRange[1])}
          </span>
        </div>
        
        {/* Range Slider */}
        <div className="px-2 mb-4">
          <Slider
            value={pendingPriceRange}
            onValueChange={setPendingPriceRange}
            max={dynamicPriceRange.max}
            min={dynamicPriceRange.min}
            step={Math.max(1, Math.round((dynamicPriceRange.max - dynamicPriceRange.min) / 100))}
            className="w-full"
          />
        </div>
        
        {/* Price Range Labels */}
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
          <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dynamicPriceRange.min)}</span>
          <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dynamicPriceRange.max)}</span>
        </div>
        
        <button
          onClick={handleApplyFilters}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md text-sm"
          disabled={isSearching}
        >
          {isSearching ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
              Applying...
            </>
          ) : (
            "Apply Filters"
          )}
        </button>
      </div>
      </div>
    </div>
  )
} 