import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Type for the incoming request body for POST/PATCH
interface ProductPayload {
  sku: string
  name: string
  price: number
  category?: string
  shippingInfo?: string
  orderFrequency?: string
  uom?: string
  vendor?: string
  stockStatus?: string
  stockLevel?: number
  rating?: number
  isRecommended?: boolean
  image?: string
  description?: string
}

// Enhanced scoring algorithm for product recommendations
function calculateProductScore(product: {
  rating?: number | null
  stockStatus?: string | null
  stockLevel?: number | null
  shippingInfo?: string | null
  price: number
}): number {
  let score = 0
  
  // CRITICAL: Check for out of stock products first - they get heavily penalized
  const isOutOfStock = product.stockStatus && 
    ['out of stock', 'unavailable', 'out_of_stock', 'o'].includes(product.stockStatus.toLowerCase())
  
  const isZeroStock = product.stockLevel === 0
  
  // If product is out of stock OR has zero stock level, heavily penalize
  if (isOutOfStock || isZeroStock) {
    return 1 // Force out of stock products to bottom with minimum score
  }
  
  // Rating weight (40% of total score) - normalize to 0-40
  if (product.rating && product.rating > 0) {
    score += (product.rating / 5) * 40
  }
  
  // Availability weight (30% of total score) - normalize to 0-30
  if (product.stockStatus) {
    switch (product.stockStatus.toLowerCase()) {
      case 'in stock':
      case 'available':
      case 'in_stock':
      case 'i': // Handle single letter codes
        score += 30
        break
      case 'low stock':
      case 'limited':
      case 'l':
        score += 20
        break
      default:
        score += 15 // Unknown status gets medium score
    }
  } else {
    score += 15 // No status info gets medium score
  }
  
  // Stock level bonus (if available)
  if (product.stockLevel && product.stockLevel > 0) {
    if (product.stockLevel >= 100) score += 5
    else if (product.stockLevel >= 50) score += 3
    else if (product.stockLevel >= 10) score += 2
    else score += 1
  }
  
  // Shipping info weight (20% of total score) - normalize to 0-20
  if (product.shippingInfo) {
    const shipping = product.shippingInfo.toLowerCase()
    if (shipping.includes('free') || shipping.includes('no charge')) {
      score += 20
    } else if (shipping.includes('same day') || shipping.includes('express')) {
      score += 18
    } else if (shipping.includes('next day') || shipping.includes('overnight')) {
      score += 16
    } else if (shipping.includes('2 day') || shipping.includes('fast')) {
      score += 14
    } else if (shipping.includes('standard') || shipping.includes('regular')) {
      score += 10
    } else {
      score += 8 // Has shipping info but unclear
    }
  } else {
    score += 5 // No shipping info gets low score
  }
  
  // Price competitiveness weight (10% of total score) - normalize to 0-10
  // Lower prices get higher scores (within reason)
  // Note: prices are stored in cents, so convert thresholds
  if (product.price && product.price > 0) {
    if (product.price <= 5000) score += 10      // <= $50.00
    else if (product.price <= 10000) score += 8 // <= $100.00
    else if (product.price <= 20000) score += 6 // <= $200.00
    else if (product.price <= 50000) score += 4 // <= $500.00
    else if (product.price <= 100000) score += 2 // <= $1000.00
    else score += 1
  }
  
  return Math.round(score * 100) / 100 // Round to 2 decimal places
}

// Smart Search Engine - Replace the search logic in app/api/products/route.ts

function buildSmartSearchQuery(searchTerm: string) {
  const search = searchTerm.trim().toLowerCase()
  
  // Smart search strategies based on query patterns
  const searchStrategies = []
  
  // Strategy 1: Exact phrase match (highest priority)
  searchStrategies.push({
    priority: 100,
    where: {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }
  })
  
  // Strategy 2: All words must be present (AND logic)
  const words = search.split(/\s+/).filter(word => word.length > 2) // Ignore short words
  if (words.length > 1) {
    const andConditions = words.map(word => ({
      OR: [
        { name: { contains: word, mode: 'insensitive' } },
        { description: { contains: word, mode: 'insensitive' } },
        { category: { contains: word, mode: 'insensitive' } }
      ]
    }))
    
    searchStrategies.push({
      priority: 80,
      where: { AND: andConditions }
    })
  }
  
  // Strategy 3: Smart category detection
  const categoryKeywords = {
    'washer': ['Washer', 'Washing Machine'],
    'dryer': ['Dryer'],
    'refrigerator': ['Refrigerators', 'Fridge'],
    'dishwasher': ['Dish Washer'],
    'stove': ['Stoves', 'Oven'],
    'lighting': ['Lighting & Fans'],
    'plumbing': ['Plumbing', 'Bathroom Plumbing', 'Kitchen Plumbing'],
    'electrical': ['Electrical'],
    'paint': ['Paint']
  }
  
  for (const [keyword, categories] of Object.entries(categoryKeywords)) {
    if (search.includes(keyword)) {
      searchStrategies.push({
        priority: 60,
        where: {
          AND: [
            { category: { in: categories } },
            {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } }
              ]
            }
          ]
        }
      })
    }
  }
  
  // Strategy 4: Individual word matching (fallback)
  if (words.length > 0) {
    searchStrategies.push({
      priority: 40,
      where: {
        OR: words.flatMap(word => [
          { name: { contains: word, mode: 'insensitive' } },
          { description: { contains: word, mode: 'insensitive' } },
          { category: { contains: word, mode: 'insensitive' } },
          { sku: { contains: word, mode: 'insensitive' } }
        ])
      }
    })
  }
  
  return searchStrategies
}

function calculateSearchRelevance(product: any, searchTerm: string): number {
  const search = searchTerm.toLowerCase()
  const name = (product.name || '').toLowerCase()
  const description = (product.description || '').toLowerCase()
  const category = (product.category || '').toLowerCase()
  
  let relevanceScore = 0
  
  // Exact phrase match in name = highest relevance
  if (name.includes(search)) {
    relevanceScore += 100
    // Bonus if it's at the beginning
    if (name.startsWith(search)) relevanceScore += 50
  }
  
  // Exact phrase in description
  if (description.includes(search)) {
    relevanceScore += 60
  }
  
  // All words present in name
  const words = search.split(/\s+/)
  const wordsInName = words.filter(word => name.includes(word)).length
  const wordCoverage = wordsInName / words.length
  relevanceScore += wordCoverage * 40
  
  // Category relevance
  if (category.includes(search.split(' ')[0])) { // First word in category
    relevanceScore += 30
  }
  
  // SKU exact match
  if ((product.sku || '').toLowerCase().includes(search)) {
    relevanceScore += 80
  }
  
  return relevanceScore
}

// Updated GET function with smart search
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Extract query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const vendor = searchParams.get('vendor') || ''
    const brandsParam = searchParams.get('brands') || ''
    const brands = brandsParam ? brandsParam.split(',').filter(Boolean) : []
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined
    
    // New parameter to control facet refresh behavior
    const refreshFacets = searchParams.get('refreshFacets') === 'true'
    
    console.log('🔍 API Filters:', { search, category, vendor, brands, minPrice, maxPrice, refreshFacets })
    const priceRange = searchParams.get('priceRange') || ''
    const sortBy = searchParams.get('sortBy') || 'score'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit
    
    // Build base where clause
    const baseWhere: any = {
      is_deleted: false
    }
    
    // Add other filters
    if (category) baseWhere.category = { contains: category }
    if (vendor) baseWhere.vendor = { contains: vendor }
    if (brands.length > 0) {
      baseWhere.brand = {
        in: brands
      }
    }
    
    // Handle price filtering - Convert dollars to cents since DB stores prices in cents
    if (minPrice !== undefined || maxPrice !== undefined) {
      baseWhere.price = {}
      // Convert dollars to cents (multiply by 100)
      if (minPrice !== undefined) baseWhere.price.gte = minPrice * 100
      if (maxPrice !== undefined) baseWhere.price.lte = maxPrice * 100
    } else if (priceRange) {
      // Price ranges in dollars - convert to cents for DB query
      const ranges: { [key: string]: { min: number; max: number } } = {
        '0-100': { min: 0, max: 10000 },        // $0-$100 → 0-10000 cents
        '100-500': { min: 10000, max: 50000 },  // $100-$500 → 10000-50000 cents
        '500-1000': { min: 50000, max: 100000 }, // $500-$1000 → 50000-100000 cents
        '1000-5000': { min: 100000, max: 500000 }, // $1000-$5000 → 100000-500000 cents
        '5000+': { min: 500000, max: 99999999 }  // $5000+ → 500000+ cents
      }
      
      if (ranges[priceRange]) {
        baseWhere.price = {
          gte: ranges[priceRange].min,
          lte: ranges[priceRange].max
        }
      }
    }

    let products: any[] = []
    let total = 0

    if (search) {
      console.log(`🔍 Smart search for: "${search}"`)
      
      // Get smart search strategies
      const searchStrategies = buildSmartSearchQuery(search)
      
      // Try each strategy until we get good results
      for (const strategy of searchStrategies.sort((a, b) => b.priority - a.priority)) {
        const searchWhere = {
          AND: [baseWhere, strategy.where]
        }
        
        const strategyProducts = await prisma.product.findMany({
          where: searchWhere,
          take: limit * 2 // Get more to allow for relevance filtering
        })
        
        if (strategyProducts.length > 0) {
          console.log(`✅ Found ${strategyProducts.length} products with strategy ${strategy.priority}`)
          
          // Calculate relevance scores
          const scoredProducts = strategyProducts.map(product => ({
            ...product,
            relevanceScore: calculateSearchRelevance(product, search),
            productScore: calculateProductScore({
              rating: product.rating ? Number(product.rating) : null,
              stockStatus: product.stockStatus,
              stockLevel: product.stockLevel,
              shippingInfo: product.shippingInfo,
              price: product.price
            })
          }))
          
          // Filter by minimum relevance threshold based on strategy
          const minRelevance = strategy.priority >= 80 ? 50 : 30
          const relevantProducts = scoredProducts.filter(p => p.relevanceScore >= minRelevance)
          
          if (relevantProducts.length >= 5 || strategy.priority <= 40) {
            // Sort by combined relevance + product quality score
            relevantProducts.sort((a: any, b: any) => {
              if (sortBy === 'price') {
                return sortOrder === 'asc' ? a.price - b.price : b.price - a.price
              }
              if (sortBy === 'shipping') {
                return sortOrder === 'asc' ? (a.shippingDays || 999) - (b.shippingDays || 999) : (b.shippingDays || 999) - (a.shippingDays || 999)
              }
              if (sortBy === 'name') {
                return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
              }
              // Default to score
              const scoreA = (a.relevanceScore * 0.7) + (a.productScore * 0.3)
              const scoreB = (b.relevanceScore * 0.7) + (b.productScore * 0.3)
              return scoreB - scoreA
            })
            
            products = relevantProducts.slice(offset, offset + limit)
            total = relevantProducts.length
            break
          }
        }
      }
      
      // Fallback if no good results
      if (products.length === 0) {
        console.log(`⚠️ Fallback search for: "${search}"`)
        const fallbackWhere = {
          AND: [
            baseWhere,
            {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { sku: { contains: search, mode: 'insensitive' } }
              ]
            }
          ]
        }
        
        products = await prisma.product.findMany({
          where: fallbackWhere,
          skip: offset,
          take: limit
        })
        
        total = await prisma.product.count({ where: fallbackWhere })
      }
      
    } else {
      // ✅ Fix: Proper orderBy for non-search queries
      const orderBy = sortBy === 'score' 
        ? { createdAt: 'desc' as const } 
        : sortBy === 'shipping'
        ? { shippingDays: sortOrder as 'asc' | 'desc' }
        : { [sortBy]: sortOrder as 'asc' | 'desc' }
      
      products = await prisma.product.findMany({
        where: baseWhere,
        skip: offset,
        take: limit,
        orderBy: orderBy
      })
      
      total = await prisma.product.count({ where: baseWhere })
    }

    // Apply product scoring for all products
    const processedProducts = products.map((product: any) => ({
      ...product,
      score: product.productScore || calculateProductScore({
        rating: product.rating ? Number(product.rating) : null,
        stockStatus: product.stockStatus,
        stockLevel: product.stockLevel,
        shippingInfo: product.shippingInfo,
        price: product.price
      }),
      isRecommended: false
    }))

    // Sort by score if no search term and score sorting requested
    if (!search && sortBy === 'score') {
      processedProducts.sort((a: any, b: any) => b.score - a.score)
    }

    // Auto-recommend the best product
    if (processedProducts.length > 0) {
      const bestProduct = processedProducts[0]
      if ((bestProduct.relevanceScore || 0) > 70 || bestProduct.score > 50) {
        bestProduct.isRecommended = true
        console.log(`🏆 Recommended: ${bestProduct.name} (Relevance: ${bestProduct.relevanceScore || 'N/A'}, Quality: ${bestProduct.score})`)
      }
    }

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1

    // Generate dynamic facets with different strategies for each facet type
    // Brand facets should be persistent (not affected by brand filters)
    // Other facets can be affected by their respective filters
    
    // Base facets query with search context
    let baseFacetsWhere: any = { is_deleted: false }
    
    // Apply search if present
    if (search) {
      baseFacetsWhere = {
        AND: [
          { is_deleted: false },
          {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              { description: { contains: search, mode: 'insensitive' as const } },
              { category: { contains: search, mode: 'insensitive' as const } },
              { sku: { contains: search, mode: 'insensitive' as const } }
            ]
          }
        ]
      }
    }

    // Brand facets strategy:
    // - If refreshFacets=true (search change): include all filters to get fresh brands for search results
    // - If refreshFacets=false (filter only): exclude brand filters to keep brand list persistent
    const brandFacetFilters = []
    if (category) brandFacetFilters.push({ category: { contains: category } })
    if (vendor) brandFacetFilters.push({ vendor: { contains: vendor } })
    
    // Only include brand filters if we're refreshing facets (search change)
    if (refreshFacets && brands.length > 0) {
      brandFacetFilters.push({ brand: { in: brands } })
    }
    
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: any = {}
      // Convert dollars to cents for DB query
      if (minPrice !== undefined) priceFilter.gte = minPrice * 100
      if (maxPrice !== undefined) priceFilter.lte = maxPrice * 100
      brandFacetFilters.push({ price: priceFilter })
    } else if (priceRange) {
      const ranges: { [key: string]: { min: number; max: number } } = {
        '0-100': { min: 0, max: 10000 },        // $0-$100 → 0-10000 cents
        '100-500': { min: 10000, max: 50000 },  // $100-$500 → 10000-50000 cents
        '500-1000': { min: 50000, max: 100000 }, // $500-$1000 → 50000-100000 cents
        '1000-5000': { min: 100000, max: 500000 }, // $1000-$5000 → 100000-500000 cents
        '5000+': { min: 500000, max: 99999999 }  // $5000+ → 500000+ cents
      }
      
      if (ranges[priceRange]) {
        brandFacetFilters.push({
          price: {
            gte: ranges[priceRange].min,
            lte: ranges[priceRange].max
          }
        })
      }
    }

    let brandFacetsWhere = baseFacetsWhere
    if (brandFacetFilters.length > 0) {
      if (brandFacetsWhere.AND) {
        brandFacetsWhere = { AND: [...brandFacetsWhere.AND, ...brandFacetFilters] }
      } else {
        brandFacetsWhere = { AND: [brandFacetsWhere, ...brandFacetFilters] }
      }
    }

    // Other facets - include all relevant filters
    const otherFacetFilters = []
    if (category) otherFacetFilters.push({ category: { contains: category } })
    if (vendor) otherFacetFilters.push({ vendor: { contains: vendor } })
    if (brands.length > 0) otherFacetFilters.push({ brand: { in: brands } })
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: any = {}
      // Convert dollars to cents for DB query
      if (minPrice !== undefined) priceFilter.gte = minPrice * 100
      if (maxPrice !== undefined) priceFilter.lte = maxPrice * 100
      otherFacetFilters.push({ price: priceFilter })
    } else if (priceRange) {
      const ranges: { [key: string]: { min: number; max: number } } = {
        '0-100': { min: 0, max: 10000 },        // $0-$100 → 0-10000 cents
        '100-500': { min: 10000, max: 50000 },  // $100-$500 → 10000-50000 cents
        '500-1000': { min: 50000, max: 100000 }, // $500-$1000 → 50000-100000 cents
        '1000-5000': { min: 100000, max: 500000 }, // $1000-$5000 → 100000-500000 cents
        '5000+': { min: 500000, max: 99999999 }  // $5000+ → 500000+ cents
      }
      
      if (ranges[priceRange]) {
        otherFacetFilters.push({
          price: {
            gte: ranges[priceRange].min,
            lte: ranges[priceRange].max
          }
        })
      }
    }

    let otherFacetsWhere = baseFacetsWhere
    if (otherFacetFilters.length > 0) {
      if (otherFacetsWhere.AND) {
        otherFacetsWhere = { AND: [...otherFacetsWhere.AND, ...otherFacetFilters] }
      } else {
        otherFacetsWhere = { AND: [otherFacetsWhere, ...otherFacetFilters] }
      }
    }

    // Get facet data - separate queries for brand vs other facets
    const [brandFacetProducts, otherFacetProducts] = await Promise.all([
      prisma.product.findMany({
        where: brandFacetsWhere,
        select: { brand: true }
      }),
      prisma.product.findMany({
        where: otherFacetsWhere,
        select: {
          category: true,
          vendor: true,
          price: true,
          stockStatus: true
        }
      })
    ])

    // Define facets interface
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

    // Calculate dynamic facets
    const facets: {
      brands: FacetItem[]
      categories: FacetItem[]
      vendors: FacetItem[]
      priceRanges: PriceRangeFacet[]
      availability: FacetItem[]
    } = {
      brands: [],
      categories: [],
      vendors: [],
      priceRanges: [
        { label: 'Under $100', value: '0-100', min: 0, max: 10000, count: 0 },        // Convert to cents
        { label: '$100 - $500', value: '100-500', min: 10000, max: 50000, count: 0 }, // Convert to cents
        { label: '$500 - $1,000', value: '500-1000', min: 50000, max: 100000, count: 0 }, // Convert to cents
        { label: '$1,000 - $5,000', value: '1000-5000', min: 100000, max: 500000, count: 0 }, // Convert to cents
        { label: '$5,000+', value: '5000+', min: 500000, max: 99999999, count: 0 }    // Convert to cents
      ],
      availability: []
    }

    // Count occurrences and build brand facets (using persistent brand data)
    const brandCounts = brandFacetProducts.reduce((acc: any, product: any) => {
      if (product.brand && product.brand.trim()) {
        acc[product.brand] = (acc[product.brand] || 0) + 1
      }
      return acc
    }, {})

    facets.brands = Object.entries(brandCounts)
      .map(([brand, count]) => ({ label: brand, value: brand, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20) // Limit to top 20 brands

    // Count occurrences and build category facets
    const categoryCounts = otherFacetProducts.reduce((acc: any, product: any) => {
      if (product.category && product.category.trim()) {
        acc[product.category] = (acc[product.category] || 0) + 1
      }
      return acc
    }, {})

    facets.categories = Object.entries(categoryCounts)
      .map(([category, count]) => ({ label: category, value: category, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15) // Limit to top 15 categories

    // Count occurrences and build vendor facets
    const vendorCounts = otherFacetProducts.reduce((acc: any, product: any) => {
      if (product.vendor && product.vendor.trim()) {
        acc[product.vendor] = (acc[product.vendor] || 0) + 1
      }
      return acc
    }, {})

    facets.vendors = Object.entries(vendorCounts)
      .map(([vendor, count]) => ({ label: vendor, value: vendor, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15) // Limit to top 15 vendors

    // Calculate price range counts
    facets.priceRanges.forEach((range: any) => {
      range.count = otherFacetProducts.filter((product: any) => 
        product.price >= range.min && product.price <= range.max
      ).length
    })

    // Calculate availability counts
    const availabilityCounts = otherFacetProducts.reduce((acc: any, product: any) => {
      if (product.stockStatus && product.stockStatus.trim()) {
        const status = product.stockStatus.toLowerCase()
        const normalizedStatus = status === 'i' || status === 'in stock' || status === 'available' || status === 'in_stock' 
          ? 'In Stock' 
          : status === 'l' || status === 'low stock' || status === 'limited'
          ? 'Low Stock'
          : status === 'o' || status === 'out of stock' || status === 'unavailable' || status === 'out_of_stock'
          ? 'Out of Stock'
          : 'Unknown'
        
        acc[normalizedStatus] = (acc[normalizedStatus] || 0) + 1
      }
      return acc
    }, {})

    facets.availability = Object.entries(availabilityCounts)
      .map(([status, count]) => ({ label: status, value: status, count: count as number }))
      .sort((a, b) => b.count - a.count)

    return NextResponse.json({
      products: processedProducts,
      facets,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts: total,
        hasNextPage,
        hasPreviousPage,
        limit
      }
    })

  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const productData: ProductPayload = await request.json()

    const product = await prisma.product.create({
      data: {
        sku: productData.sku,
        name: productData.name,
        price: productData.price,
        category: productData.category,
        shippingInfo: productData.shippingInfo,
        orderFrequency: productData.orderFrequency,
        uom: productData.uom || 'EA',
        vendor: productData.vendor,
        stockStatus: productData.stockStatus,
        stockLevel: productData.stockLevel,
        rating: productData.rating,
        isRecommended: productData.isRecommended || false,
        image: productData.image,
        description: productData.description,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Product created successfully',
      product,
    })
  } catch (error: any) {
    console.error('Error creating product:', error)
    
    if (error.code === 'P2002' && error.meta?.target?.includes('sku')) {
      return NextResponse.json(
        { error: 'A product with this SKU already exists' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
} 