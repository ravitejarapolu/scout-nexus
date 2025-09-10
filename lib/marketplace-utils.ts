import { Product } from "@/types"

export interface MarketplaceProduct extends Product {
  savings: number
  discountedPrice: number
  discountPercentage: number
}

export interface MarketplaceStats {
  totalProducts: number
  totalCategories: number
  totalVendors: number
  averagePrice: number
  totalSavings: number
  sitewideDiscount: number
}

export interface CategoryData {
  category: string
  count: number
  products: MarketplaceProduct[]
}

// Calculate savings for products based on sitewide discount
export function calculateProductSavings(
  products: Product[], 
  discountPercentage: number = 20
): MarketplaceProduct[] {
  const discount = discountPercentage / 100
  
  return products.map(product => ({
    ...product,
    savings: product.price * discount,
    discountedPrice: product.price * (1 - discount),
    discountPercentage
  }))
}

// Get top deals based on highest savings
export function getTopDeals(
  products: Product[], 
  limit: number = 12, 
  discountPercentage: number = 20
): MarketplaceProduct[] {
  const productsWithSavings = calculateProductSavings(products, discountPercentage)
  
  return productsWithSavings
    .sort((a, b) => b.savings - a.savings)
    .slice(0, limit)
}

// Group products by category
export function groupProductsByCategory(
  products: Product[]
): { [category: string]: Product[] } {
  return products.reduce((acc, product) => {
    if (product.category) {
      if (!acc[product.category]) {
        acc[product.category] = []
      }
      acc[product.category].push(product)
    }
    return acc
  }, {} as { [category: string]: Product[] })
}

// Get category statistics
export function getCategoryStats(
  products: Product[]
): CategoryData[] {
  const grouped = groupProductsByCategory(products)
  
  return Object.entries(grouped)
    .map(([category, categoryProducts]) => ({
      category,
      count: categoryProducts.length,
      products: calculateProductSavings(categoryProducts)
    }))
    .sort((a, b) => b.count - a.count)
}

// Calculate marketplace statistics
export function calculateMarketplaceStats(
  products: Product[],
  discountPercentage: number = 20
): MarketplaceStats {
  const totalProducts = products.length
  const categories = new Set(products.map(p => p.category).filter(Boolean))
  const vendors = new Set(products.map(p => p.vendor).filter(Boolean))
  
  const totalValue = products.reduce((sum, p) => sum + p.price, 0)
  const averagePrice = totalProducts > 0 ? totalValue / totalProducts : 0
  const totalSavings = totalValue * (discountPercentage / 100)

  return {
    totalProducts,
    totalCategories: categories.size,
    totalVendors: vendors.size,
    averagePrice,
    totalSavings,
    sitewideDiscount: discountPercentage
  }
}

// Format currency for display
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { 
    style: "currency", 
    currency: "USD" 
  }).format(amount / 100) // Convert cents to dollars
}

// Get price range label
export function getPriceRangeLabel(price: number): string {
  const priceInDollars = price / 100
  
  if (priceInDollars < 50) return '$0-$50'
  if (priceInDollars < 100) return '$50-$100'
  if (priceInDollars < 500) return '$100-$500'
  if (priceInDollars < 1000) return '$500-$1000'
  return '$1000+'
}

// Filter products by various criteria
export function filterProducts(
  products: Product[],
  filters: {
    category?: string
    vendor?: string
    minPrice?: number
    maxPrice?: number
    rating?: number
    inStock?: boolean
  }
): Product[] {
  return products.filter(product => {
    if (filters.category && product.category !== filters.category) return false
    if (filters.vendor && product.vendor !== filters.vendor) return false
    if (filters.minPrice && product.price < filters.minPrice * 100) return false
    if (filters.maxPrice && product.price > filters.maxPrice * 100) return false
    if (filters.rating && (!product.rating || product.rating < filters.rating)) return false
    if (filters.inStock && product.stockStatus !== 'In Stock') return false
    return true
  })
}

// Sort products by various criteria
export function sortProducts(
  products: Product[],
  sortBy: 'price' | 'name' | 'rating' | 'savings' = 'price',
  sortOrder: 'asc' | 'desc' = 'desc'
): Product[] {
  const sorted = [...products]
  
  sorted.sort((a, b) => {
    let aValue: any
    let bValue: any
    
    switch (sortBy) {
      case 'price':
        aValue = a.price
        bValue = b.price
        break
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'rating':
        aValue = a.rating || 0
        bValue = b.rating || 0
        break
      case 'savings':
        aValue = a.price * 0.2 // 20% discount
        bValue = b.price * 0.2
        break
      default:
        aValue = a.price
        bValue = b.price
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })
  
  return sorted
}

// Generate search suggestions
export function generateSearchSuggestions(
  products: Product[],
  query: string,
  limit: number = 5
): string[] {
  const suggestions: string[] = []
  
  // Add product names
  products
    .filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, limit)
    .forEach(p => suggestions.push(p.name))
  
  // Add categories
  const categories = new Set(products.map(p => p.category).filter(Boolean))
  categories.forEach(category => {
    if (category && category.toLowerCase().includes(query.toLowerCase())) {
      suggestions.push(category)
    }
  })
  
  // Add vendors
  const vendors = new Set(products.map(p => p.vendor).filter(Boolean))
  vendors.forEach(vendor => {
    if (vendor && vendor.toLowerCase().includes(query.toLowerCase())) {
      suggestions.push(vendor)
    }
  })
  
  return [...new Set(suggestions)].slice(0, limit)
} 