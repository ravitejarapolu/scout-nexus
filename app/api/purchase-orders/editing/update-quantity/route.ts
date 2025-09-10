import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { poId, updates, orderedBy } = await request.json()

    if (!poId) {
      return NextResponse.json({ error: 'Purchase Order ID is required' }, { status: 400 })
    }

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json({ error: 'updates must be a non-empty array' }, { status: 400 })
    }

    if (!orderedBy) {
      return NextResponse.json({ error: 'User is required' }, { status: 400 })
    }

    const editingPO = await prisma.purchaseOrder.findFirst({
      where: { id: poId, orderStatus: 'Editing', is_deleted: false } as any,
    })

    if (!editingPO) {
      return NextResponse.json({ error: 'No purchase order in "Editing" state found.' }, { status: 404 })
    }

    const updatedPO = await prisma.$transaction(async (tx) => {
      // Update each line item quantity
      for (const u of updates) {
        if (!u?.id || typeof u.quantity !== 'number' || u.quantity < 1) continue
        await tx.lineItem.update({
          where: { id: u.id },
          data: { quantity: u.quantity },
        })
      }

      // Fetch all items to recalc totals
      const allItems = await tx.lineItem.findMany({
        where: { purchaseOrderId: editingPO.id, is_deleted: false },
      })

      const totalAmount = allItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const tax = Math.round(totalAmount * 0.07)
      const grandTotal = totalAmount + tax

      const historyEntry = {
        date: new Date().toISOString(),
        event: `Updated quantities for ${updates.length} item(s)`,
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
          items: allItems.length,
          orderStatus: 'Active',
          orderHistory: [...currentHistory, historyEntry] as any,
        },
      })
      return po
    })

    const finalPO = await prisma.purchaseOrder.findUnique({
      where: { id: updatedPO.id },
      include: { lineItems: true },
    })

    return NextResponse.json({
      success: true,
      message: 'Line item quantities updated successfully',
      purchaseOrder: finalPO,
    })
  } catch (error: any) {
    console.error('API Error updating item quantities:', error)
    return NextResponse.json({ error: 'Failed to update item quantities', details: error?.message || 'Unknown error' }, { status: 500 })
  }
} 