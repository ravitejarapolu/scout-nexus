import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const activePO = await prisma.purchaseOrder.findFirst({
      where: {
        orderStatus: 'Active',
        is_deleted: false,
      } as any,
      include: {
        lineItems: {
          where: {
            is_deleted: false,
          } as any,
        },
      },
    })

    if (!activePO) {
      // It's not an error if one isn't found, just means there's no active PO.
      return NextResponse.json(null)
    }

    // Map orderStatus to status for frontend compatibility
    const responseData = {
      ...activePO,
      status: activePO.orderStatus,
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching active purchase order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch active purchase order' },
      { status: 500 }
    )
  }
} 