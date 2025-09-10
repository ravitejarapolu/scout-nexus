import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { poId, lineItemIds, orderedBy } = await request.json()

    if (!poId) {
      return NextResponse.json({ error: 'Purchase Order ID is required' }, { status: 400 })
    }

    if (!Array.isArray(lineItemIds) || lineItemIds.length === 0) {
      return NextResponse.json({ error: 'lineItemIds must be a non-empty array' }, { status: 400 })
    }

    if (!orderedBy) {
      return NextResponse.json({ error: 'User is required' }, { status: 400 })
    }

    const editingPO = await prisma.purchaseOrder.findFirst({
      where: {
        id: poId,
        orderStatus: 'Editing',
        is_deleted: false,
      } as any,
    })

    if (!editingPO) {
      return NextResponse.json({ error: 'No purchase order in "Editing" state found.' }, { status: 404 })
    }

    const updatedPO = await prisma.$transaction(async (tx) => {
      // Soft-delete the specified items
      await tx.lineItem.updateMany({
        where: { id: { in: lineItemIds }, purchaseOrderId: editingPO.id },
        data: { is_deleted: true },
      })

      // Fetch remaining (non-deleted) items to recalc totals
      const remaining = await tx.lineItem.findMany({
        where: { purchaseOrderId: editingPO.id, is_deleted: false },
      })

      const totalAmount = remaining.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const tax = Math.round(totalAmount * 0.07)
      const grandTotal = totalAmount + tax

      const historyEntry = {
        date: new Date().toISOString(),
        event: `Removed ${lineItemIds.length} item(s)` ,
        person: orderedBy,
      }
      const currentHistory = Array.isArray(editingPO.orderHistory) ? editingPO.orderHistory : []

      const po = await tx.purchaseOrder.update({
        where: { id: editingPO.id },
        data: {
          totalAmount,
          subtotal: totalAmount,
          tax,
          grandTotal,
          items: remaining.length,
          orderStatus: 'Active',
          orderHistory: [...currentHistory, historyEntry] as any,
        },
      })

      return po
    })

    const finalPurchaseOrder = await prisma.purchaseOrder.findUnique({
      where: { id: updatedPO.id },
      include: { lineItems: true },
    })

    return NextResponse.json({
      success: true,
      message: 'Items removed and purchase order updated successfully',
      purchaseOrder: finalPurchaseOrder,
    })
  } catch (error: any) {
    console.error('API Error removing items from PO:', error)
    return NextResponse.json(
      { error: 'Failed to remove items from purchase order', details: error?.message || 'Unknown error' },
      { status: 500 },
    )
  }
} 