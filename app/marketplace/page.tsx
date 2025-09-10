"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { FiltersProvider, useFilters } from "@/hooks/use-filters"
import { FiltersAndSearch } from "@/components/marketplace/filters-and-search"
import type { Product, PurchaseOrder, LineItem } from "@/types"
import { POWidget } from "@/components/marketplace/po-widget"
import { Loader2 } from "lucide-react"
import { MarketplaceHomePage } from "@/components/marketplace/marketplace-homepage"
import { ProductSearchResults } from "@/components/marketplace/product-search-results"
import { useSavings, SavingsProvider } from "@/hooks/use-savings"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { toast } from "sonner"
import { SidebarFilters } from "@/components/marketplace/sidebar-filters"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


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

interface ProductsApiResponse {
  products: Product[]
  facets: {
    brands: FacetItem[]
    categories: FacetItem[]
    vendors: FacetItem[]
    priceRanges: PriceRangeFacet[]
    availability: FacetItem[]
  }
  pagination: {
    currentPage: number
    totalPages: number
    totalProducts: number
    hasNextPage: boolean
    hasPreviousPage: boolean
    limit: number
  }
}

interface EditingPO extends PurchaseOrder {
  lineItems: LineItem[];
}

function MarketplaceContent() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [isFiltering, setIsFiltering] = useState(false)
  const [isSorting, setIsSorting] = useState(false)
  const { 
    searchTerm, 
    setInputSearchTerm, 
    executeSearch, 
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
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder
  } = useFilters()
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [unfilteredSearchResults, setUnfilteredSearchResults] = useState<Product[]>([])
  const [apiError, setApiError] = useState<string | null>(null)
  const [previousSearchTerm, setPreviousSearchTerm] = useState<string>('')
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 50, // Show more products on marketplace
    totalProducts: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  })
  const [availableFilters, setAvailableFilters] = useState({
    brands: [] as FacetItem[],
    categories: [] as FacetItem[],
    vendors: [] as FacetItem[],
    priceRanges: [] as PriceRangeFacet[],
    availability: [] as FacetItem[]
  })
  const [editingPOId, setEditingPOId] = useState<string | null>(null);
  const [originalLineItemSKUs, setOriginalLineItemSKUs] = useState<Set<string>>(new Set());

  // Use shared PO widget hook
  const {
    showPOWidget,
    setShowPOWidget,
    poItems,
    handleAddToPO,
    handleUpdateQuantity,
    handleSavePO,
    clearItems,
    supplierInfo,
    setPOLineItems
  } = useSharedPOWidget()

  const searchParams = useSearchParams()
  const editPO = searchParams.get('editPO')
  const router = useRouter()

  // Function to fetch unfiltered search results for price range calculation
  const fetchUnfilteredSearchResults = async (searchTerm: string) => {
    try {
      if (!searchTerm) {
        setUnfilteredSearchResults([])
        return
      }

      // Only use search term, no filters
      const params = new URLSearchParams({
        search: searchTerm,
        limit: "1000" // Get more results for accurate price range
      })

      const response = await fetch(`/api/products?${params.toString()}`, { cache: 'no-store' })
      if (!response.ok) {
        throw new Error(`Failed to fetch unfiltered search results: ${response.statusText}`)
      }

      const data: ProductsApiResponse = await response.json()
      setUnfilteredSearchResults(data.products)
    } catch (error) {
      console.error('Error fetching unfiltered search results:', error)
      setUnfilteredSearchResults([])
    }
  }

  // Function to fetch products from API based on current URL parameters
  const fetchProducts = async (page: number = 1, refreshFacets: boolean = false) => {
    try {
      setIsLoading(true)
      setApiError(null)

      // Build query parameters from current URL
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        refreshFacets: refreshFacets.toString()
        // Removed sortBy and sortOrder to use API defaults (score-based sorting)
      })

      // Read parameters directly from URL searchParams
      const currentSearch = searchParams.get('q') || ''
      const currentCategory = searchParams.get('category') || ''
      const currentVendor = searchParams.get('vendor') || ''
      const currentBrands = searchParams.get('brands') || ''
      const currentMinPrice = searchParams.get('minPrice') || ''
      const currentMaxPrice = searchParams.get('maxPrice') || ''
      const currentSortBy = searchParams.get('sortBy') || 'score'
      const currentSortOrder = searchParams.get('sortOrder') || 'desc'

      console.log('🔍 Fetching with URL params:', { 
        currentSearch, 
        currentCategory, 
        currentVendor, 
        currentBrands, 
        currentMinPrice, 
        currentMaxPrice,
        currentSortBy,
        currentSortOrder,
        refreshFacets 
      })

      // Add search term
      if (currentSearch) {
        params.append('search', currentSearch)
      }

      // Add category filter
      if (currentCategory && currentCategory !== "All") {
        params.append('category', currentCategory)
      }

      // Add vendor filter
      if (currentVendor && currentVendor !== "All") {
        params.append('vendor', currentVendor)
      }

      // Add brand filters
      if (currentBrands) {
        params.append('brands', currentBrands)
      }

      // Add price filters
      if (currentMinPrice) {
        params.append('minPrice', currentMinPrice)
      }
      if (currentMaxPrice) {
        params.append('maxPrice', currentMaxPrice)
      }

      // Add sorting
      if (currentSortBy) {
        params.append('sortBy', currentSortBy)
      }
      if (currentSortOrder) {
        params.append('sortOrder', currentSortOrder)
      }

      const response = await fetch(`/api/products?${params.toString()}`, { cache: 'no-store' })

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.statusText}`)
      }

      const data: ProductsApiResponse = await response.json()

      // Update state with API response
      setFilteredProducts(data.products)
      if (page === 1) {
        setAllProducts(data.products) // For homepage when no filters
      }
      setPagination(data.pagination)
      setAvailableFilters(data.facets)

    } catch (error) {
      console.error('Error fetching products:', error)
      setApiError(error instanceof Error ? error.message : 'Failed to fetch products')
      toast.error('Failed to load products. Please try again.')
    } finally {
      setIsLoading(false)
      setIsSearching(false)
      setIsFiltering(false)
      setIsSorting(false)
    }
  }

  // Listen for URL parameter changes and reload data
  useEffect(() => {
    const currentParams = searchParams.toString()
    const currentSearch = searchParams.get('q') || ''
    
    console.log('🔄 URL parameters changed:', currentParams)
    
    // Detect if search term changed
    const searchTermChanged = currentSearch !== previousSearchTerm
    
    console.log('🔍 Search analysis:', {
      currentSearch,
      previousSearchTerm,
      searchTermChanged
    })
    
    // Update previous search term
    setPreviousSearchTerm(currentSearch)
    
    // If search term changed, fetch unfiltered results for price range calculation
    if (searchTermChanged) {
      fetchUnfilteredSearchResults(currentSearch)
    }
    
    // Fetch products with appropriate facet refresh strategy:
    // - If search term changed: refresh all facets (refreshFacets=true)
    // - If only filters changed: keep brand facets persistent (refreshFacets=false)
    fetchProducts(1, searchTermChanged)
  }, [searchParams])

  // Initial load and check for editing PO
  useEffect(() => {
    const initializeMarketplace = async () => {
      // Initialize previous search term to current search term to avoid false search change detection
      const currentSearch = searchParams.get('q') || ''
      setPreviousSearchTerm(currentSearch)
      
      // Fetch unfiltered search results if there's an initial search term
      if (currentSearch) {
        fetchUnfilteredSearchResults(currentSearch)
      }
      
      // Check for a PO in "Editing" state
      try {
        const response = await fetch('/api/purchase-orders/editing');
        const editingPO = await response.json() as EditingPO | null;

        if (editingPO && editingPO.lineItems) {
          toast.info(`Editing PO #${editingPO.orderNumber}. Items have been added to your cart.`);
          
          // Clear any existing items in the cart
          clearItems();
          
          const originalSKUs = new Set(editingPO.lineItems.map(item => item.sku));
          setOriginalLineItemSKUs(originalSKUs);

          // Set all line items in the cart at once
          setPOLineItems(editingPO.lineItems);

          setEditingPOId(editingPO.id);
        }
      } catch (error) {
        console.error("Error checking for editing PO:", error);
        toast.error("Could not check for an active editing session.");
      }
    };

    initializeMarketplace();
  }, []) // Runs only on initial mount

  // Set loading states when search term or filters change
  useEffect(() => {
    if (searchTerm) {
      setIsSearching(true)
    }
  }, [searchTerm])

  useEffect(() => {
    if (selectedCategory !== "All" || minPrice || maxPrice || selectedVendor !== "All" || selectedBrands.length > 0) {
      setIsFiltering(true)
    }
  }, [selectedCategory, minPrice, maxPrice, selectedVendor, selectedBrands])

  const handleSortChange = (value: string) => {
    setIsSorting(true)
    const [newSortBy, newSortOrder] = value.split(':')
    const params = new URLSearchParams(window.location.search)
    params.set('sortBy', newSortBy)
    params.set('sortOrder', newSortOrder)
    router.push(`?${params.toString()}`)
  }

  const handleAddToProductOnPage = (product: Product) => {
    handleAddToPO(product)
  }

  const handleSearchTermClick = (term: string) => {
    setInputSearchTerm(term)
    executeSearch()
  }

  const getActiveFilters = () => {
    const filters = []
    if (searchTerm) filters.push(`"${searchTerm}"`)
    if (selectedCategory !== "All") filters.push(selectedCategory)
    if (minPrice) filters.push(`Min Price: $${minPrice}`)
    if (maxPrice) filters.push(`Max Price: $${maxPrice}`)
    if (selectedVendor !== "All") filters.push(selectedVendor)
    if (selectedBrands.length > 0) filters.push(`Brands: ${selectedBrands.join(", ")}`)
    return filters.join(", ")
  }

  // Show loading state
  if (isLoading && !filteredProducts.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-lg text-gray-600 dark:text-white">Loading products...</p>
      </div>
    )
  }

  // Note: Removed the full-page loading state so sidebar filters remain visible during loading

  // Show error state
  if (apiError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="text-center">
          <p className="text-lg text-red-600 dark:text-red-400 mb-4">Error loading products</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{apiError}</p>
          <button
            onClick={() => fetchProducts(1, true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const areFiltersActive = searchTerm || selectedCategory !== "All" || minPrice || maxPrice || selectedVendor !== "All" || selectedBrands.length > 0

  return (
    <div className="space-y-8">
      {!areFiltersActive ? (
          // Homepage layout - no sidebar, just content
          <MarketplaceHomePage
            onAddToPO={handleAddToProductOnPage}
          />
        ) : (
          // Search results layout - completely replace homepage with sidebar + results
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Faceted Search Sidebar */}
            <div className="lg:w-80 flex-shrink-0">
              <SidebarFilters 
                searchResults={unfilteredSearchResults}
                availableFilters={availableFilters}
              />
            </div>
            
            {/* Search Results Content */}
            <div className="flex-1 min-w-0">
              {isSearching || isFiltering || isSorting ? (
                // Loading state for product results only
                <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-lg text-gray-600 dark:text-white">
                    {isSearching ? "Searching products..." : isFiltering ? "Applying filters..." : "Sorting products..."}
                  </p>
                </div>
              ) : filteredProducts.length > 0 ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                      All Products ({pagination.totalProducts} results)
                    </h2>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
                        <Select onValueChange={handleSortChange} value={`${sortBy}:${sortOrder}`}>
                          <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Best Match" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="score:desc">Best Match</SelectItem>
                            <SelectItem value="price:asc">Price: Low to High</SelectItem>
                            <SelectItem value="price:desc">Price: High to Low</SelectItem>
                            <SelectItem value="shipping:asc">Shipping: Fast to Slow</SelectItem>
                            <SelectItem value="shipping:desc">Shipping: Slow to Fast</SelectItem>
                            <SelectItem value="name:asc">Name: A to Z</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <ProductSearchResults
                    products={filteredProducts}
                    onAddToPO={handleAddToProductOnPage}
                    isLoading={isLoading}
                  />
                </>
              ) : (
                <div className="text-center text-gray-600 dark:text-white py-12">
                  <p className="text-lg mb-2">No products found</p>
                  <p className="text-sm">Try adjusting your search terms or filters</p>
                </div>
              )}
            </div>
          </div>
        )}

        <POWidget
          showPOWidget={showPOWidget}
          setShowPOWidget={setShowPOWidget}
          items={poItems}
          onUpdateQuantity={handleUpdateQuantity}
          onSavePO={handleSavePO}
          clearItems={clearItems}
          propertyId="01"
          orderedBy="System"
          supplier="Chadwell Supply"
          supplierInfo={supplierInfo}
          editingPOId={editingPOId}
          originalLineItemSKUs={originalLineItemSKUs}
        />
    </div>
  )
}

export default function MarketplacePage() {
  return (
    <SavingsProvider>
      <FiltersProvider>
        <div className="min-h-screen bg-gray-50"  >
          <div className="container mx-auto px-4 py-8 md:py-12">
            <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
            <p className="text-lg  mb-6">
              Browse and add products to your purchase order.
            </p>
            
            {/* Search bar always at top */}
            <FiltersAndSearch showPOWidget={false} setShowPOWidget={() => { }} itemCount={0} />
            
            <MarketplaceContent />
          </div>
        </div>
      </FiltersProvider>
    </SavingsProvider>
  )
}

