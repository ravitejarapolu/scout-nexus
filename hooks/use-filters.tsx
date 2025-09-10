"use client"

import React, { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"

interface FiltersContextType {
  searchTerm: string
  inputSearchTerm: string
  setInputSearchTerm: (term: string) => void
  executeSearch: () => void
  executeSearchWithFilters: (filters: {
    brands?: string[]
    minPrice?: string
    maxPrice?: string
    category?: string
    vendor?: string
  }) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  minPrice: string
  setMinPrice: (price: string) => void
  maxPrice: string
  setMaxPrice: (price: string) => void
  selectedVendor: string
  setSelectedVendor: (vendor: string) => void
  selectedBrands: string[]
  setSelectedBrands: (brands: string[]) => void
  toggleBrand: (brand: string) => void
  sortBy: string
  setSortBy: (sort: string) => void
  sortOrder: string
  setSortOrder: (order: string) => void
  categories: string[]
  vendors: string[]
  clearFilters: () => void
  isSearching: boolean
}

const FiltersContext = createContext<FiltersContextType | undefined>(undefined)

const PREDEFINED_CATEGORIES = [
  "All",
  "Adhesives & Sealants",
  "Appliances",
  "Bathroom Plumbing",
  "Building Supplies",
  "Dish Washer",
  "Drinking Fountains & Bottle Filling Stations",
  "Dryer",
  "Electrical",
  "Electronics",
  "Flooring",
  "Gauges & Thermometers",
  "Hangers, Strut & Fasteners",
  "Hardware",
  "Health & Personal Care",
  "Heating & Cooling",
  "Hospitality",
  "Institutional and Utility Sinks & Faucets",
  "Janitorial",
  "Kitchen Plumbing",
  "Lighting & Fans",
  "Paint",
  "Paint, Equipment & Supplies",
  "Pipe & Tubing",
  "Pipe Fittings",
  "Plumbing Parts & Supplies",
  "Pumps",
  "Refrigerators",
  "Safety & Security",
  "Stoves",
  "Tools",
  "Valves",
  "Washer",
  "Water Heaters"
]

const PREDEFINED_VENDORS = ["All", "Chadwell Supply", "Sherwin-Williams", "PPG"]
// You could also dynamically generate vendors from allProducts if preferred:
// const dynamicVendors = ["All", ...Array.from(new Set(allProducts.map(p => p.vendor).filter(Boolean) as string[]))];

export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "")
  const [inputSearchTerm, setInputSearchTerm] = useState(searchParams.get("q") || "")
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All")
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "")
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "")
  const [selectedVendor, setSelectedVendor] = useState(searchParams.get("vendor") || "All")
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const brandsParam = searchParams.get("brands")
    return brandsParam ? brandsParam.split(",").filter(Boolean) : []
  })
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "score")
  const [sortOrder, setSortOrder] = useState(searchParams.get("sortOrder") || "desc")
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    setSearchTerm(searchParams.get("q") || "")
    setInputSearchTerm(searchParams.get("q") || "")
    setSelectedCategory(searchParams.get("category") || "All")
    setMinPrice(searchParams.get("minPrice") || "")
    setMaxPrice(searchParams.get("maxPrice") || "")
    setSelectedVendor(searchParams.get("vendor") || "All")
    const brandsParam = searchParams.get("brands")
    setSelectedBrands(brandsParam ? brandsParam.split(",").filter(Boolean) : [])
    setSortBy(searchParams.get("sortBy") || "score")
    setSortOrder(searchParams.get("sortOrder") || "desc")
  }, [searchParams])

  // Function to toggle brand selection
  const toggleBrand = useCallback((brand: string) => {
    setSelectedBrands(prev => {
      if (prev.includes(brand)) {
        return prev.filter(b => b !== brand)
      } else {
        return [...prev, brand]
      }
    })
  }, [])

  // Static data for categories and vendors
  const categories = PREDEFINED_CATEGORIES
  const vendors = PREDEFINED_VENDORS

  const updateUrl = useCallback(
    (params: Record<string, string>) => {
      const current = new URLSearchParams(Array.from(searchParams.entries()))
      
      // Update or remove each parameter
      Object.entries(params).forEach(([key, value]) => {
        if (value && value !== "All") {
          current.set(key, value)
        } else {
          current.delete(key)
        }
      })

      // Only update URL if we're not on the home page
      if (pathname !== "/") {
        const search = current.toString()
        const query = search ? `?${search}` : ""
        router.push(`${pathname}${query}`)
      }
    },
    [searchParams, pathname, router]
  )

  const executeSearch = useCallback(async () => {
    setIsSearching(true)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const searchChanged = searchTerm !== inputSearchTerm
    setSearchTerm(inputSearchTerm)
    
    // If search term is empty, reset all filters to defaults
    if (!inputSearchTerm.trim()) {
      setSelectedCategory("All")
      setMinPrice("")
      setMaxPrice("")
      setSelectedVendor("All")
      setSelectedBrands([])
      setSortBy("score")
      setSortOrder("desc")
      updateUrl({})
      setIsSearching(false)
      return
    }
    
    // If search term changed, clear all existing filters to get fresh facets
    if (searchChanged) {
      setSelectedCategory("All")
      setMinPrice("")
      setMaxPrice("")
      setSelectedVendor("All")
      setSelectedBrands([])
      setSortBy("score")
      setSortOrder("desc")
      updateUrl({
        q: inputSearchTerm,
        category: "All",
        minPrice: "",
        maxPrice: "",
        vendor: "All",
        brands: "",
        sortBy: "score",
        sortOrder: "desc"
      })
    } else {
      // If search term same, apply existing filters
      updateUrl({
        q: inputSearchTerm,
        category: selectedCategory,
        minPrice,
        maxPrice,
        vendor: selectedVendor,
        brands: selectedBrands.join(","),
        sortBy: sortBy,
        sortOrder: sortOrder,
      })
    }
    
    setIsSearching(false)
  }, [inputSearchTerm, searchTerm, selectedCategory, minPrice, maxPrice, selectedVendor, selectedBrands, sortBy, sortOrder, updateUrl])

  const executeSearchWithFilters = useCallback(async (filters: {
    brands?: string[]
    minPrice?: string
    maxPrice?: string
    category?: string
    vendor?: string
  }) => {
    setIsSearching(true)
    
    // Update state with new filter values
    if (filters.brands !== undefined) setSelectedBrands(filters.brands)
    if (filters.minPrice !== undefined) setMinPrice(filters.minPrice)
    if (filters.maxPrice !== undefined) setMaxPrice(filters.maxPrice)
    if (filters.category !== undefined) setSelectedCategory(filters.category)
    if (filters.vendor !== undefined) setSelectedVendor(filters.vendor)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Update URL with current search term and new filters
    updateUrl({
      q: inputSearchTerm,
      category: filters.category || selectedCategory,
      minPrice: filters.minPrice || minPrice,
      maxPrice: filters.maxPrice || maxPrice,
      vendor: filters.vendor || selectedVendor,
      brands: (filters.brands || selectedBrands).join(","),
      sortBy: sortBy,
      sortOrder: sortOrder,
    })
    
    setIsSearching(false)
  }, [inputSearchTerm, selectedCategory, minPrice, maxPrice, selectedVendor, selectedBrands, sortBy, sortOrder, updateUrl])

  const clearFilters = useCallback(() => {
    setSearchTerm("")
    setInputSearchTerm("")
    setSelectedCategory("All")
    setMinPrice("")
    setMaxPrice("")
    setSelectedVendor("All")
    setSelectedBrands([])
    setSortBy("score")
    setSortOrder("desc")
    updateUrl({})
  }, [updateUrl])

  const value = {
    searchTerm,
    inputSearchTerm,
    setInputSearchTerm,
    executeSearch,
    executeSearchWithFilters,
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
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    categories,
    vendors,
    clearFilters,
    isSearching,
  }

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>
}

export function useFilters() {
  const context = useContext(FiltersContext)
  if (context === undefined) {
    throw new Error("useFilters must be used within a FiltersProvider")
  }
  return context
}
