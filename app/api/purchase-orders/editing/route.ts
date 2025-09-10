import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const editingPO = await prisma.purchaseOrder.findFirst({
      where: {
        orderStatus: 'Editing',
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

    if (!editingPO) {
      // Return null if no PO is currently being edited. This is an expected state.
      return NextResponse.json(null)
    }

    // Map orderStatus to status for frontend compatibility
    const responseData = {
      ...editingPO,
      status: editingPO.orderStatus,
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching "Editing" purchase order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch the purchase order being edited' },
      { status: 500 }
    )
  }
} 