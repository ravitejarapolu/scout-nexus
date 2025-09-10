import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { existingPOId, confirm } = await request.json()

    if (!existingPOId || !confirm) {
      return NextResponse.json(
        { error: 'Missing required fields: existingPOId and confirmation' },
        { status: 400 }
      )
    }

    // Verify the existing PO exists
    const existingPO = await prisma.purchaseOrder.findFirst({
      where: {
        id: existingPOId,
        is_deleted: false,
      }
    })

    if (!existingPO) {
      return NextResponse.json(
        { error: 'Purchase order not found' },
        { status: 404 }
      )
    }

    // Overwrite by changing status to Draft or marking as deleted
    const updatedPO = await prisma.$transaction(async (tx) => {
      // Update the existing PO to Draft status (or mark as deleted)
      const updated = await tx.purchaseOrder.update({
        where: { id: existingPOId },
        data: {
          orderStatus: 'Draft' as any, // Change from Active to Draft
          orderHistory: {
            push: {
              date: new Date(),
              event: 'Status Changed',
              person: 'System',
              details: 'Changed from Active to Draft to allow new Active PO'
            }
          }
        }
      })

      return updated
    })

    return NextResponse.json({
      success: true,
      message: 'Existing purchase order status changed to Draft',
      updatedPO: {
        id: updatedPO.id,
        orderNumber: updatedPO.orderNumber,
        status: updatedPO.orderStatus,
      }
    })
  } catch (error: any) {
    console.error('Error overwriting purchase order:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to overwrite purchase order',
        details: error.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
}
