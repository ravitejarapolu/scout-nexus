import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Get query parameters for customization
    const { searchParams } = new URL(request.url)
    const sitewideDiscount = parseFloat(searchParams.get('discount') || '0.20') // Default 20% discount for top deals
    const categoryDiscount = parseFloat(searchParams.get('categoryDiscount') || '0.09') // 9% discount for category products
    const topDealsLimit = parseInt(searchParams.get('topDealsLimit') || '12')
    const categoryLimit = parseInt(searchParams.get('categoryLimit') || '8')
    const maxCategories = parseInt(searchParams.get('maxCategories') || '4')
    const page = parseInt(searchParams.get('page') || '1')
    const categoriesPerPage = parseInt(searchParams.get('categoriesPerPage') || '4')
    
    // Get all available categories from database
    const allAvailableCategories = await prisma.product.groupBy({
      by: ['category'],
      where: {
        is_deleted: false,
        price: { gt: 0 },
        category: { not: null }
      },
      _count: {
        category: true
      },
      having: {
        category: { _count: { gt: 0 } }
      },
      orderBy: {
        _count: {
          category: 'desc'
        }
      }
    })

    const allCategoryNames = allAvailableCategories.map(cat => cat.category).filter(Boolean) as string[]
    
    // Calculate pagination for categories
    const totalCategories = allCategoryNames.length
    const totalPages = Math.ceil(totalCategories / categoriesPerPage)
    const startIndex = (page - 1) * categoriesPerPage
    const endIndex = startIndex + categoriesPerPage
    const paginatedCategories = allCategoryNames.slice(startIndex, endIndex)
    
    // Define specific categories to show on first page (homepage)
    const specificCategories = page === 1 
      ? ["Refrigerators", "Dryers", "Stoves", "Bathroom Plumbing", "Tools"].filter(cat => allCategoryNames.includes(cat))
      : paginatedCategories

    // Get all active products
    const allProducts = await prisma.product.findMany({
      where: {
        is_deleted: false,
        price: { gt: 0 } // Only products with valid prices
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Define the category cycle for top deals
    const topDealsCategories = ["Refrigerators", "Stoves", "Washer", "Dryers", "Tools", "Faucet"]
    
    // Define specific faucet SKUs to show
    const specificFaucetSkus = ["10176162", "10161812"]
    
    // Get products from each category first to ensure we have variety
    const categoryProductsMap = new Map()
    
    // Fetch multiple products for each category
    for (const categoryName of topDealsCategories) {
      if (categoryName === "Faucet") {
        // For faucets, get the specific SKUs
        const faucetProducts = await Promise.all(
          specificFaucetSkus.map(sku => 
            prisma.product.findFirst({
              where: {
                is_deleted: false,
                sku: sku,
                price: { gt: 0 }
              }
            })
          )
        )
        categoryProductsMap.set(categoryName, faucetProducts.filter(p => p !== null))
      } else {
        // For other categories, get top 3 products to ensure variety
        const products = await prisma.product.findMany({
          where: {
            is_deleted: false,
            category: categoryName,
            price: { gt: 0 }
          },
          orderBy: {
            price: 'desc'
          },
          take: 3
        })
        categoryProductsMap.set(categoryName, products)
      }
    }
    
    // Now create the alternating pattern by cycling through categories
    const topDealsProducts = []
    for (let i = 0; i < 12; i++) {
      const categoryIndex = i % topDealsCategories.length
      const categoryName = topDealsCategories[categoryIndex]
      const productIndex = Math.floor(i / topDealsCategories.length) // Which product in this category
      
      const availableProducts = categoryProductsMap.get(categoryName) || []
      if (availableProducts.length > productIndex) {
        topDealsProducts.push(availableProducts[productIndex])
      }
    }

    // Filter out null results and calculate top deals
    const topDeals = topDealsProducts
      .filter(product => product !== null)
      .map(product => ({
        ...product,
        savings: product.price * sitewideDiscount,
        discountedPrice: product.price * (1 - sitewideDiscount),
        discountPercentage: Math.round(sitewideDiscount * 100)
      }))
      .slice(0, topDealsLimit) // Ensure we don't exceed the limit

    // Get products for specific categories
    const categoryProducts = await Promise.all(
      specificCategories.map(async (categoryName) => {
        // First get the count of products in this category
        const count = await prisma.product.count({
          where: {
            is_deleted: false,
            category: categoryName
          }
        })

        // Then get the products for this category
        const products = await prisma.product.findMany({
          where: {
            is_deleted: false,
            category: categoryName
          },
          orderBy: {
            price: 'desc' // Show higher priced items first
          },
          take: categoryLimit
        })

        return {
          category: categoryName,
          count: count,
          products: products.map(product => ({
            ...product,
            savings: product.price * categoryDiscount,
            discountedPrice: product.price * (1 - categoryDiscount),
            discountPercentage: Math.round(categoryDiscount * 100)
          }))
        }
      })
    )

    // Filter out categories with no products
    const categoriesWithProducts = categoryProducts.filter(cat => cat.count > 0)

    // Get featured/recommended products
    const featuredProducts = await prisma.product.findMany({
      where: {
        is_deleted: false,
        isRecommended: true
      },
      take: 6
    })

    // Get trending products (based on recent activity or high ratings)
    const trendingProducts = await prisma.product.findMany({
      where: {
        is_deleted: false,
        rating: { gte: 4.0 }
      },
      orderBy: [
        { rating: 'desc' },
        { price: 'desc' }
      ],
      take: 6
    })

    // Calculate marketplace stats
    const totalProducts = allProducts.length
    const averagePrice = allProducts.length > 0 
      ? allProducts.reduce((sum, p) => sum + p.price, 0) / allProducts.length 
      : 0
    const totalSavings = topDeals.reduce((sum, p) => sum + p.savings, 0)

    return NextResponse.json({
      success: true,
      data: {
        topDeals: page === 1 ? topDeals : [], // Only return top deals on first page
        categories: categoriesWithProducts,
        featuredProducts: page === 1 ? featuredProducts : [], // Only return featured on first page
        trendingProducts: page === 1 ? trendingProducts : [], // Only return trending on first page
        stats: {
          totalProducts,
          totalCategories: allCategoryNames.length,
          averagePrice,
          totalSavings,
          sitewideDiscount: Math.round(sitewideDiscount * 100),
          categoryDiscount: Math.round(categoryDiscount * 100)
        },
        pagination: {
          currentPage: page,
          totalPages,
          totalCategories: allCategoryNames.length,
          categoriesPerPage,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      }
    })

  } catch (error) {
    console.error('Error fetching homepage data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch homepage data' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 