import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function safeParseCount(value: any): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return Math.round(value);
  if (typeof value === 'string') {
    const cleanedValue = value.replace(/[^0-9.-]+/g, "");
    const num = parseInt(cleanedValue, 10);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

export async function POST(request: Request) {
  try {
    const { existingPOId, newLineItems } = await request.json()

    if (!existingPOId || !newLineItems || !Array.isArray(newLineItems)) {
      return NextResponse.json(
        { error: 'Missing required fields: existingPOId and newLineItems' },
        { status: 400 }
      )
    }

    // Verify the existing PO exists and is active
    const existingPO = await prisma.purchaseOrder.findFirst({
      where: {
        id: existingPOId,
        orderStatus: 'Active',
        is_deleted: false,
      },
      include: {
        lineItems: {
          where: {
            is_deleted: false,
          }
        }
      }
    })

    if (!existingPO) {
      return NextResponse.json(
        { error: 'Active purchase order not found' },
        { status: 404 }
      )
    }

    // Merge the line items
    const updatedPO = await prisma.$transaction(async (tx) => {
      // Create a map of existing items by SKU
      const existingItemsBySku = new Map<string, any>()
      existingPO.lineItems.forEach(item => {
        existingItemsBySku.set(item.sku, item)
      })

      // Process new line items
      let totalAddedAmount = 0
      let addedItemsCount = 0

      for (const newItem of newLineItems) {
        const existingItem = existingItemsBySku.get(newItem.sku)
        
        if (existingItem) {
          // Update existing item - increase quantity
          const additionalQuantity = safeParseCount(newItem.quantity)
          await tx.lineItem.update({
            where: { id: existingItem.id },
            data: {
              quantity: existingItem.quantity + additionalQuantity,
              price: Number(newItem.price), // Update to latest price
            }
          })
          totalAddedAmount += Number(newItem.price) * additionalQuantity
        } else {
          // Create new item
          await tx.lineItem.create({
            data: {
              purchaseOrderId: existingPOId,
              sku: newItem.sku,
              price: Number(newItem.price),
              description: newItem.description,
              uom: newItem.uom,
              glcode: newItem.glcode || '',
              glDescription: newItem.glDescription || '',
              unitNumber: newItem.unitNumber || '',
              non_taxable: newItem.non_taxable,
              quantity: safeParseCount(newItem.quantity),
            }
          })
          totalAddedAmount += Number(newItem.price) * safeParseCount(newItem.quantity)
          addedItemsCount++
        }
      }

      // Update PO totals
      const newSubtotal = existingPO.subtotal + totalAddedAmount
      const newTax = existingPO.non_taxable ? 0 : Math.round(newSubtotal * 0.07) // Assuming 7% tax
      const newGrandTotal = newSubtotal + existingPO.shipping + newTax
      
      // Calculate additional savings from new items (assuming 9% discount already applied to prices)
      const additionalSavings = Math.round(totalAddedAmount * 0.09 / 0.91) // Calculate original savings
      const newSavings = existingPO.savings + additionalSavings

      // Update the purchase order
      const updated = await tx.purchaseOrder.update({
        where: { id: existingPOId },
        data: {
          items: existingPO.items + addedItemsCount,
          subtotal: newSubtotal,
          totalAmount: newSubtotal,
          tax: newTax,
          grandTotal: newGrandTotal,
          savings: newSavings,
          orderHistory: {
            push: {
              date: new Date(),
              event: 'Items Merged',
              person: 'System',
              details: `Added ${newLineItems.length} items to existing order`
            }
          }
        },
        include: {
          lineItems: {
            where: {
              is_deleted: false,
            }
          }
        }
      })

      return updated
    })

    return NextResponse.json({
      success: true,
      message: 'Purchase order merged successfully',
      purchaseOrder: {
        ...updatedPO,
        status: updatedPO.orderStatus, // For frontend compatibility
      }
    })
  } catch (error: any) {
    console.error('Error merging purchase orders:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to merge purchase orders',
        details: error.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
}
