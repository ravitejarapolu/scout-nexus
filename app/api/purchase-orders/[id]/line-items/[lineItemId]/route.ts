import { NextResponse } from "next/server"
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function PATCH(
  request: Request,
  { params }: { params: { id: string; lineItemId: string } }
) {
  try {
    const updatedItem = await request.json()
    const { lineItemId } = params

    // Update the line item in the database
    const updatedLineItem = await prisma.lineItem.update({
      where: { id: lineItemId },
      data: {
        sku: updatedItem.sku,
        price: updatedItem.price,
        description: updatedItem.description,
        uom: updatedItem.uom,
        glcode: updatedItem.glcode,
        glDescription: updatedItem.glDescription,
        unitNumber: updatedItem.unitNumber,
        non_taxable: updatedItem.non_taxable,
        quantity: updatedItem.quantity,
      }
    })

    return NextResponse.json(updatedLineItem)
  } catch (error) {
    console.error("Error updating line item:", error)
    if ((error as any).code === 'P2025') { // Prisma code for record not found
      return NextResponse.json(
        { error: "Line item not found" },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { error: "Failed to update line item" },
      { status: 500 }
    )
  }
} 