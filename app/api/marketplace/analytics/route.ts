import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'all' // 'all', 'week', 'month', 'year'

    // Get total products count
    const totalProducts = await prisma.product.count({
      where: { is_deleted: false }
    })

    // Get products by category
    const categoryStats = await prisma.product.groupBy({
      by: ['category'],
      where: { is_deleted: false },
      _count: {
        category: true
      },
      _avg: {
        price: true
      },
      orderBy: {
        _count: {
          category: 'desc'
        }
      }
    })

    // Get products by vendor
    const vendorStats = await prisma.product.groupBy({
      by: ['vendor'],
      where: { is_deleted: false },
      _count: {
        vendor: true
      },
      _avg: {
        price: true
      },
      orderBy: {
        _count: {
          vendor: 'desc'
        }
      },
      take: 10
    })

    // Get price distribution
    const priceRanges = [
      { name: '$0-$50', min: 0, max: 5000 },
      { name: '$50-$100', min: 5000, max: 10000 },
      { name: '$100-$500', min: 10000, max: 50000 },
      { name: '$500-$1000', min: 50000, max: 100000 },
      { name: '$1000+', min: 100000, max: 99999999 }
    ]

    const priceDistribution = await Promise.all(
      priceRanges.map(async (range) => {
        const count = await prisma.product.count({
          where: {
            is_deleted: false,
            price: {
              gte: range.min,
              lte: range.max
            }
          }
        })
        return {
          range: range.name,
          count,
          percentage: totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0
        }
      })
    )

    // Get rating distribution
    const ratingStats = await prisma.product.groupBy({
      by: ['rating'],
      where: {
        is_deleted: false,
        rating: { not: null }
      },
      _count: {
        rating: true
      }
    })

    // Get stock status distribution
    const stockStats = await prisma.product.groupBy({
      by: ['stockStatus'],
      where: { is_deleted: false },
      _count: {
        stockStatus: true
      }
    })

    // Calculate average price
    const avgPriceResult = await prisma.product.aggregate({
      where: { is_deleted: false },
      _avg: { price: true },
      _min: { price: true },
      _max: { price: true }
    })

    // Get recommended products count
    const recommendedCount = await prisma.product.count({
      where: {
        is_deleted: false,
        isRecommended: true
      }
    })

    // Calculate total potential savings (assuming 20% discount)
    const SITEWIDE_DISCOUNT = 0.20
    const totalValue = await prisma.product.aggregate({
      where: { is_deleted: false },
      _sum: { price: true }
    })

    const totalSavings = (totalValue._sum.price || 0) * SITEWIDE_DISCOUNT

    // Get recent products (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentProducts = await prisma.product.count({
      where: {
        is_deleted: false,
        createdAt: { gte: thirtyDaysAgo }
      }
    })

    return NextResponse.json({
      success: true,
      analytics: {
        overview: {
          totalProducts,
          totalCategories: categoryStats.length,
          totalVendors: vendorStats.length,
          averagePrice: avgPriceResult._avg.price || 0,
          minPrice: avgPriceResult._min.price || 0,
          maxPrice: avgPriceResult._max.price || 0,
          recommendedProducts: recommendedCount,
          totalValue: totalValue._sum.price || 0,
          totalSavings,
          recentProducts
        },
        categories: categoryStats.map(stat => ({
          category: stat.category,
          count: stat._count.category,
          averagePrice: stat._avg.price || 0
        })),
        vendors: vendorStats.map(stat => ({
          vendor: stat.vendor,
          count: stat._count.vendor,
          averagePrice: stat._avg.price || 0
        })),
        priceDistribution,
        ratingDistribution: ratingStats.map(stat => ({
          rating: stat.rating,
          count: stat._count.rating
        })),
        stockDistribution: stockStats.map(stat => ({
          status: stat.stockStatus,
          count: stat._count.stockStatus
        }))
      }
    })

  } catch (error) {
    console.error('Error fetching marketplace analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 