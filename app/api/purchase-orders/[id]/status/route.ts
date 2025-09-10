import { NextResponse } from "next/server"
import { PrismaClient } from '@prisma/client'




const prisma = new PrismaClient()

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const requestBody = await request.json()
    const { status, comments, reason, person, date, recipientEmail } = requestBody
    const poId = params.id

    console.log('🔄 Status Update Request:', {
      poId,
      requestBody,
      timestamp: new Date().toISOString()
    })

 

    // Find the purchase order first - try by ID, then by orderNumber (only non-deleted)
    let existingPO = await prisma.purchaseOrder.findFirst({
      where: { 
        id: poId,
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

    // If not found by ID, try to find by orderNumber
    if (!existingPO) {
      console.log('🔍 Trying to find PO by orderNumber:', poId)
      existingPO = await prisma.purchaseOrder.findFirst({
        where: { 
          orderNumber: poId,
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
      console.log('❌ PO not found:', poId)
      return NextResponse.json({ error: "Purchase order not found" }, { status: 404 })
    }

    console.log('✅ Found PO:', {
      id: existingPO.id,
      orderNumber: existingPO.orderNumber,
      currentStatus: existingPO.orderStatus,
      lineItemsCount: existingPO.lineItems?.length || 0
    })

    // Prepare the new order history entry
    const newHistoryEntry = {
      date: new Date().toISOString(),
      event: status,
      person: person || existingPO.orderedBy,
      ...(reason && { reason }),
      ...(comments && { comments })
    }

    // Get existing order history and add the new entry using bracket notation
    const currentHistory = Array.isArray((existingPO as any).orderHistory) 
      ? ((existingPO as any).orderHistory as any[])
      : []
    
    const updatedHistory = [newHistoryEntry, ...currentHistory]

    console.log('📝 Updating PO status:', {
      from: existingPO.orderStatus,
      to: status,
      historyLength: updatedHistory.length
    })

    // Prepare update data
    const updateData: any = {
      orderStatus: status,
      orderHistory: updatedHistory,
    }

    if (recipientEmail) {
      updateData.recipientEmail = recipientEmail;
    }

    const timestamp = date ? new Date(date) : new Date();
    switch (status) {
      case 'Sent':
        updateData.sentAt = timestamp;
        break;
      case 'Viewed':
        updateData.viewedAt = timestamp;
        break;
      case 'Scheduled':
        updateData.scheduledAt = timestamp;
        break;
    }


    // Update the purchase order using bracket notation for Json fields
    const updatedPO = await prisma.purchaseOrder.update({
      where: { id: existingPO.id },
      data: updateData,
      include: { lineItems: true }
    })


   

    console.log('✅ PO status updated successfully:', {
      id: updatedPO.id,
      newStatus: updatedPO.orderStatus
    })

    // Map orderStatus to status for frontend compatibility
    const responseData = {
      ...updatedPO,
      status: updatedPO.orderStatus,
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error("❌ Error updating purchase order status:", error)
    console.error("❌ Error details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      poId: params.id,
      timestamp: new Date().toISOString()
    })
    return NextResponse.json(
      { 
        error: "Failed to update purchase order status",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 