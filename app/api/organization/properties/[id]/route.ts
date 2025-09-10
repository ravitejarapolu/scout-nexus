import { NextResponse, NextRequest } from "next/server";
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from "@/lib/workos-auth";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const { id: propertyId } = await params

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Get property with unit count
    const property = await prisma.property.findFirst({
      where: { 
        id: propertyId,
        organizationId: org.id
      },
      include: {
        _count: {
          select: {
            units: true
          }
        }
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: property.id,
      propertyName: property.propertyName,
      siteId: property.siteId,
      syncStatus: property.syncStatus,
      lastSyncAt: property.lastSyncAt,
      unitCount: property._count.units
    })

  } catch (error) {
    console.error('Error getting property:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to view properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}

export async function POST(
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
    const { propertyName, locationId, rpId, siteId } = body

    // Validate required fields
    if (!propertyName || !locationId) {
      return NextResponse.json(
        { error: 'Property name and location ID are required' },
        { status: 400 }
      )
    }

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Check if property exists and belongs to this organization
    const existingProperty = await prisma.property.findFirst({
      where: {
        id: params.id,
        organizationId: org.id
      }
    })

    if (!existingProperty) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    // Update the property
    const updatedProperty = await prisma.property.update({
      where: { id: params.id },
      data: {
        propertyName,
        locationId,
        rpId: rpId || null,
        siteId: siteId || null
      },
      select: {
        id: true,
        propertyName: true,
        locationId: true,
        rpId: true,
        siteId: true
      }
    })

    return NextResponse.json({
      success: true,
      property: updatedProperty
    })

  } catch (error) {
    console.error('Error updating property:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to update properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while updating property' },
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

    // Check if property exists and belongs to this organization
    const existingProperty = await prisma.property.findFirst({
      where: {
        id: params.id,
        organizationId: org.id
      }
    })

    if (!existingProperty) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    // Delete the property
    await prisma.property.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Property deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting property:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to delete properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while deleting property' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
} 