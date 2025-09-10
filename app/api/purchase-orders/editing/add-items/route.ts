import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { lineItems, poId, orderedBy } = await request.json()

    if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
      return NextResponse.json({ error: 'Line items are required' }, { status: 400 })
    }
    if (!poId) {
      return NextResponse.json({ error: 'Purchase Order ID is required' }, { status: 400 })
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
      return NextResponse.json({ error: 'No active purchase order in "Editing" state found.' }, { status: 404 })
    }

    const updatedPurchaseOrder = await prisma.$transaction(async (prisma) => {
        // 1. Add new line items
        await prisma.lineItem.createMany({
            data: lineItems.map((item: any) => ({
                ...item,
                purchaseOrderId: editingPO.id,
            })),
        });

        // 2. Recalculate totals
        const allLineItems = await prisma.lineItem.findMany({
            where: { purchaseOrderId: editingPO.id }
        });

        const totalAmount = allLineItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = totalAmount * 0.07;
        const grandTotal = totalAmount + tax;

        const newHistoryEntry = {
            date: new Date().toISOString(),
            event: `Added ${lineItems.length} new item(s)`,
            person: orderedBy,
        };
        const currentHistory = Array.isArray(editingPO.orderHistory) ? editingPO.orderHistory : [];

        // 3. Update the PO with new totals and set status back to "Active"
        const po = await prisma.purchaseOrder.update({
            where: { id: editingPO.id },
            data: {
                totalAmount,
                subtotal: totalAmount,
                tax,
                grandTotal,
                items: allLineItems.length,
                orderStatus: 'Active', // Finalize back to Active
                orderHistory: [...currentHistory, newHistoryEntry] as any,
            },
        });
        return po;
    });


    const finalPurchaseOrder = await prisma.purchaseOrder.findUnique({
        where: { id: editingPO.id },
        include: { lineItems: true },
    });

    return NextResponse.json({
        success: true,
        message: 'Items added and purchase order updated successfully',
        purchaseOrder: finalPurchaseOrder
    })

  } catch (error: any) {
    console.error('API Error adding items to PO:', error)
    return NextResponse.json(
      {
        error: 'Failed to add items to purchase order',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
} 