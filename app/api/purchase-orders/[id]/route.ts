import { NextResponse } from 'next/server'
import { PrismaClient  } from '@prisma/client'
import type { PurchaseOrder, LineItem } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = await params;
  try {
    // Try to find by database ID first, then by orderNumber (only non-deleted records)
    let purchaseOrder = await prisma.purchaseOrder.findFirst({
      where: { 
        id,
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

    // If not found by ID, try to find by orderNumber
    if (!purchaseOrder) {
      purchaseOrder = await prisma.purchaseOrder.findFirst({
        where: { 
          orderNumber: id,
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
    }

    if (!purchaseOrder) {
      return NextResponse.json(
        { error: 'Purchase order not found' },
        { status: 404 }
      )
    }

    // Map orderStatus to status for frontend compatibility
    const responseData = {
      ...purchaseOrder,
      status: purchaseOrder.orderStatus,
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching purchase order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase order' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const requestBody = await request.json()
    const { lineItems, status, person, ...updatedData } = requestBody

    console.log('🔄 PO Update Request:', {
      poId: id,
      hasLineItems: !!lineItems,
      lineItemsCount: lineItems?.length || 0,
      status,
      updatedDataKeys: Object.keys(updatedData),
      timestamp: new Date().toISOString()
    })

    // Find the purchase order first - try by ID, then by orderNumber
    console.log('🔍 Looking for PO by ID:', id)
    let existingPO = await prisma.purchaseOrder.findFirst({
      where: { 
        id,
        is_deleted: false,
      } as any,
      include: { 
        lineItems: {
          where: {
            is_deleted: false,
          } as any,
        },
      }
    })

    console.log('🔍 Found PO by ID:', existingPO ? 'Yes' : 'No')

    if (!existingPO) {
      console.log('🔍 Trying to find PO by orderNumber:', id)
      existingPO = await prisma.purchaseOrder.findFirst({
        where: { 
          orderNumber: id,
          is_deleted: false,
        } as any,
        include: { 
          lineItems: {
            where: {
              is_deleted: false,
            } as any,
          },
        }
      })
      console.log('🔍 Found PO by orderNumber:', existingPO ? 'Yes' : 'No')
    }

    if (!existingPO) {
      console.log('❌ PO not found for update:', id)
      return NextResponse.json(
        { error: 'Purchase order not found' },
        { status: 404 }
      )
    }

    console.log('✅ Found PO for update:', {
      id: existingPO.id,
      orderNumber: existingPO.orderNumber,
      currentStatus: existingPO.orderStatus,
      existingLineItems: existingPO.lineItems?.length || 0
    })

    // Map status to orderStatus for Prisma
    const prismaData: any = {
      ...updatedData,
      ...(status && { orderStatus: status }),
    }

    // Add a new history entry if status is changing
    if (status && person) {
      const newHistoryEntry = {
        date: new Date().toISOString(),
        event: `Status changed to ${status}`,
        person: person,
      };
      // Ensure orderHistory is an array before pushing
      const currentHistory = Array.isArray(existingPO.orderHistory) ? existingPO.orderHistory : [];
      prismaData.orderHistory = [...currentHistory, newHistoryEntry];
    }

    console.log('📝 Preparing update with prisma data:', {
      prismaDataKeys: Object.keys(prismaData),
      willUpdateLineItems: !!(lineItems && lineItems.length > 0)
    })

    // Prisma doesn't support directly updating nested relations in this way with SQLite.
    // We'll update the purchase order and its line items in a transaction.
    const updatedPurchaseOrder = await prisma.$transaction(async (prisma) => {
      console.log('📝 Starting transaction - updating PO...')
      const po = await prisma.purchaseOrder.update({
        where: { id: existingPO.id },
        data: prismaData,
      });

      if (lineItems && lineItems.length > 0) {
        console.log('📝 Updating line items - deleting old ones...')
        // Delete existing line items and create new ones
        await prisma.lineItem.deleteMany({
          where: { purchaseOrderId: existingPO.id },
        });
        
        console.log('📝 Creating new line items:', lineItems.length)
        await prisma.lineItem.createMany({
          data: lineItems.map((item: any) => ({
            ...item,
            id: item.id || undefined, // use existing id if available
            purchaseOrderId: existingPO.id,
          })),
        });
      }

      console.log('✅ Transaction completed successfully')
      return po;
    });

    const finalPurchaseOrder = await prisma.purchaseOrder.findUnique({
        where: { id: existingPO.id },
        include: { lineItems: true },
    });

    // Map orderStatus to status for frontend compatibility
    const responseData = {
      ...finalPurchaseOrder,
      status: finalPurchaseOrder?.orderStatus,
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Purchase order updated successfully',
      purchaseOrder: responseData
    })
  } catch (error: any) {
    console.error('❌ API Error in PO Update:', error)
    console.error('❌ Detailed error info:', {
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      poId: id,
      timestamp: new Date().toISOString(),
      errorType: typeof error,
      errorConstructor: error?.constructor?.name
    })
    
    return NextResponse.json(
      { 
        error: 'Failed to update purchase order',
        details: error?.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    // Find the purchase order first - try by ID, then by orderNumber (only non-deleted)
    let existingPO = await prisma.purchaseOrder.findFirst({
      where: { 
        id,
        is_deleted: false,
      } as any,
    })

    if (!existingPO) {
      existingPO = await prisma.purchaseOrder.findFirst({
        where: { 
          orderNumber: id,
          is_deleted: false,
        } as any,
      })
    }

    if (!existingPO) {
      return NextResponse.json(
        { error: 'Purchase order not found' },
        { status: 404 }
      )
    }
    
    // Soft delete: mark as deleted with timestamp and user
    const deletedPO = await prisma.$transaction(async (prisma) => {
        const now = new Date()
        
        // Soft delete all related line items
        await prisma.lineItem.updateMany({
            where: { 
              purchaseOrderId: existingPO.id,
              is_deleted: false,
            } as any,
            data: {
              is_deleted: true,
            } as any,
        });

        // Soft delete the purchase order
        const purchaseOrder = await prisma.purchaseOrder.update({
            where: { id: existingPO.id },
            data: {
              is_deleted: true,
            } as any,
        });

        return purchaseOrder;
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Purchase order deleted successfully',
      deletedPurchaseOrder: deletedPO
    })
  } catch (error: any) {
    console.error('🔴 API Error:', error)
    if (error.code === 'P2025') { // Prisma code for record not found
        return NextResponse.json(
            { error: 'Purchase order not found' },
            { status: 404 }
        )
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to delete purchase order',
        details: error?.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
} 
