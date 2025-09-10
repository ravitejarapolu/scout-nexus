import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const limit = parseInt(searchParams.get('limit') || '10')
    const type = searchParams.get('type') || 'all' // 'all', 'products', 'categories', 'vendors'

    if (!query.trim()) {
      return NextResponse.json({
        success: true,
        results: [],
        suggestions: []
      })
    }

    const results: any[] = []
    let suggestions: string[] = []

    if (type === 'all' || type === 'products') {
      // Search products with autocomplete
      const products = await prisma.product.findMany({
        where: {
          is_deleted: false,
          OR: [
            { name: { contains: query, mode: 'insensitive' as const } },
            { sku: { contains: query, mode: 'insensitive' as const } },
            { category: { contains: query, mode: 'insensitive' as const } },
            { vendor: { contains: query, mode: 'insensitive' as const } },
            { brand: { contains: query, mode: 'insensitive' as const } }
          ]
        },
        take: limit,
        orderBy: [
          { isRecommended: 'desc' },
          { rating: 'desc' },
          { price: 'desc' }
        ]
      })

      results.push(...products.map(product => ({
        type: 'product',
        id: product.id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        category: product.category,
        vendor: product.vendor,
        brand: product.brand,
        image: product.image,
        rating: product.rating,
        shippingInfo: product.shippingInfo
      })))

      // Generate suggestions from product names
      const productSuggestions = products
        .map(p => p.name)
        .filter(name => name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
      
      suggestions.push(...productSuggestions)
    }

    if (type === 'all' || type === 'categories') {
      // Search categories
      const categories = await prisma.product.findMany({
        where: {
          is_deleted: false,
          category: { contains: query, mode: 'insensitive' as const }
        },
        select: {
          category: true
        },
        distinct: ['category'],
        take: 5
      })

      results.push(...categories.map(cat => ({
        type: 'category',
        name: cat.category,
        value: cat.category
      })))

      suggestions.push(...categories.map(c => c.category || '').filter(Boolean))
    }

    if (type === 'all' || type === 'vendors') {
      // Search vendors
      const vendors = await prisma.product.findMany({
        where: {
          is_deleted: false,
          vendor: { contains: query, mode: 'insensitive' as const }
        },
        select: {
          vendor: true
        },
        distinct: ['vendor'],
        take: 5
      })

      results.push(...vendors.map(vendor => ({
        type: 'vendor',
        name: vendor.vendor,
        value: vendor.vendor
      })))

      suggestions.push(...vendors.map(v => v.vendor || '').filter(Boolean))
    }

    // Remove duplicates from suggestions
    suggestions = [...new Set(suggestions)]

    return NextResponse.json({
      success: true,
      results,
      suggestions: suggestions.slice(0, 10)
    })

  } catch (error) {
    console.error('Error in marketplace search:', error)
    return NextResponse.json(
      { error: 'Failed to perform search' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 