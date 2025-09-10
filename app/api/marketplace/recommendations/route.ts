import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const priceRange = searchParams.get('priceRange') // 'low', 'medium', 'high'
    const limit = parseInt(searchParams.get('limit') || '6')
    const type = searchParams.get('type') || 'featured' // 'featured', 'trending', 'similar'

    const whereClause: any = {
      is_deleted: false,
      price: { gt: 0 }
    }

    // Add category filter if provided
    if (category) {
      whereClause.category = category
    }

    // Add price range filter
    if (priceRange) {
      const priceRanges = {
        low: { gte: 0, lte: 5000 }, // $0-$50
        medium: { gte: 5000, lte: 50000 }, // $50-$500
        high: { gte: 50000, lte: 99999999 } // $500+
      }
      
      if (priceRanges[priceRange as keyof typeof priceRanges]) {
        whereClause.price = priceRanges[priceRange as keyof typeof priceRanges]
      }
    }

    let orderBy: any[] = []

    switch (type) {
      case 'featured':
        orderBy = [
          { isRecommended: 'desc' },
          { rating: 'desc' },
          { price: 'desc' }
        ]
        break
      
      case 'trending':
        orderBy = [
          { rating: 'desc' },
          { price: 'desc' },
          { createdAt: 'desc' }
        ]
        break
      
      case 'similar':
        // For similar products, we'll use category and price range
        orderBy = [
          { category: 'asc' },
          { price: 'desc' },
          { rating: 'desc' }
        ]
        break
      
      default:
        orderBy = [
          { isRecommended: 'desc' },
          { rating: 'desc' },
          { price: 'desc' }
        ]
    }

    const recommendations = await prisma.product.findMany({
      where: whereClause,
      orderBy: orderBy,
      take: limit
    })

    // Calculate savings for each product (assuming 20% sitewide discount)
    const SITEWIDE_DISCOUNT = 0.20
    const productsWithSavings = recommendations.map(product => ({
      ...product,
      savings: product.price * SITEWIDE_DISCOUNT,
      discountedPrice: product.price * (1 - SITEWIDE_DISCOUNT),
      discountPercentage: Math.round(SITEWIDE_DISCOUNT * 100)
    }))

    return NextResponse.json({
      success: true,
      recommendations: productsWithSavings,
      type,
      filters: {
        category,
        priceRange,
        limit
      }
    })

  } catch (error) {
    console.error('Error fetching recommendations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recommendations' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 