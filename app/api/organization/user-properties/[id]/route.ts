import { NextRequest, NextResponse } from 'next/server'
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth'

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
    const { isActive } = body

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Check if user-property assignment exists and belongs to this organization
    const existingAssignment = await prisma.userProperty.findFirst({
      where: {
        id: params.id,
        property: {
          organizationId: org.id
        }
      },
      include: {
        property: {
          select: {
            id: true,
            propertyName: true,
            locationId: true
          }
        }
      }
    })

    if (!existingAssignment) {
      return NextResponse.json(
        { error: 'User-property assignment not found' },
        { status: 404 }
      )
    }

    // Update the assignment
    const updatedAssignment = await prisma.userProperty.update({
      where: { id: params.id },
      data: {
        isActive: isActive !== undefined ? isActive : existingAssignment.isActive
      },
      include: {
        property: {
          select: {
            id: true,
            propertyName: true,
            locationId: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'User-property assignment updated successfully',
      userProperty: updatedAssignment
    })

  } catch (error) {
    console.error('Error updating user-property assignment:', error)
    
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to manage user properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while updating user-property assignment' },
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

    // Check if user-property assignment exists and belongs to this organization
    const existingAssignment = await prisma.userProperty.findFirst({
      where: {
        id: params.id,
        property: {
          organizationId: org.id
        }
      }
    })

    if (!existingAssignment) {
      return NextResponse.json(
        { error: 'User-property assignment not found' },
        { status: 404 }
      )
    }

    // Soft delete by setting isActive to false
    await prisma.userProperty.update({
      where: { id: params.id },
      data: { isActive: false }
    })

    return NextResponse.json({
      success: true,
      message: 'User-property assignment removed successfully'
    })

  } catch (error) {
    console.error('Error removing user-property assignment:', error)
    
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to manage user properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while removing user-property assignment' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}
