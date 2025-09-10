import { NextRequest, NextResponse } from "next/server"
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from "@/lib/workos-auth"

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const body = await request.json()
    const { name, accountNumber } = body

    if (!name || !accountNumber) {
      return NextResponse.json(
        { error: "Name and account number are required" },
        { status: 400 }
      )
    }

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Update GL code in database
    const updatedGlAccount = await prisma.glAccount.update({
      where: {
        id: params.id,
        organizationId: org.id // Ensure user can only update their org's GL codes
      },
      data: {
        glCode: accountNumber,
        glName: name
      }
    })

    const updatedGlCode = {
      id: updatedGlAccount.id,
      name: updatedGlAccount.glName || updatedGlAccount.glCode,
      accountNumber: updatedGlAccount.glCode
    }

    return NextResponse.json({
      success: true,
      glCode: updatedGlCode
    })
  } catch (error) {
    console.error('Error updating GL code:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: "Insufficient permissions to update GL codes" },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to update GL code" },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Delete GL code from database
    await prisma.glAccount.delete({
      where: {
        id: params.id,
        organizationId: org.id // Ensure user can only delete their org's GL codes
      }
    })

    return NextResponse.json({
      success: true,
      message: "GL code deleted successfully"
    })
  } catch (error) {
    console.error('Error deleting GL code:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: "Insufficient permissions to delete GL codes" },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to delete GL code" },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
} 