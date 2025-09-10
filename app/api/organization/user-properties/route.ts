import { NextRequest, NextResponse } from 'next/server'
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth'

export async function GET(request: NextRequest) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Get all user-property assignments for this organization
    const userProperties = await prisma.userProperty.findMany({
      where: {
        property: {
          organizationId: org.id
        },
        isActive: true
      },
      include: {
        property: {
          select: {
            id: true,
            propertyName: true,
            locationId: true
          }
        }
      },
      orderBy: {
        assignedAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      userProperties
    })

  } catch (error) {
    console.error('Error fetching user properties:', error)
    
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
      { error: 'Internal server error while fetching user properties' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const body = await request.json()
    const { userId, propertyId } = body

    if (!userId || !propertyId) {
      return NextResponse.json(
        { error: 'User ID and Property ID are required' },
        { status: 400 }
      )
    }

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Verify the property belongs to this organization
    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        organizationId: org.id
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found or does not belong to this organization' },
        { status: 404 }
      )
    }

    // Check if assignment already exists
    const existingAssignment = await prisma.userProperty.findFirst({
      where: {
        userId,
        propertyId,
        isActive: true
      }
    })

    if (existingAssignment) {
      return NextResponse.json(
        { error: 'User is already assigned to this property' },
        { status: 409 }
      )
    }

    // Create the user-property assignment
    const userProperty = await prisma.userProperty.create({
      data: {
        userId,
        propertyId,
        assignedBy: user.id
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
      message: 'Property assigned to user successfully',
      userProperty
    })

  } catch (error) {
    console.error('Error assigning property to user:', error)
    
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
      { error: 'Internal server error while assigning property to user' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}


