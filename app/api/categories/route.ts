import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Get all distinct categories from the Product table
    const categories = await prisma.product.findMany({
      select: {
        category: true
      },
      where: {
        category: {
          not: null
        }
      },
      distinct: ['category']
    })

    // Extract category names and filter out null/empty values
    const categoryNames = categories
      .map(item => item.category)
      .filter((category): category is string => 
        category !== null && category !== undefined && category.trim() !== ''
      )
      .sort() // Sort alphabetically

    return NextResponse.json({
      success: true,
      categories: categoryNames,
      count: categoryNames.length
    })

  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 