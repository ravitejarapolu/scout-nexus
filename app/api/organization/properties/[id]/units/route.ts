import { NextRequest, NextResponse } from 'next/server'
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth'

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

    // Get property to verify it exists and belongs to the organization
    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        organizationId: org.id
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    // Get units for this property
    const units = await prisma.unit.findMany({
      where: {
        propertyId: propertyId
      },
      orderBy: [
        { buildingNumber: 'asc' },
        { unitNumber: 'asc' }
      ]
    })

    // Transform units data for frontend consumption
    const transformedUnits = units.map(unit => {
      // Helper function to safely convert decimal to number
      const safeNumber = (value: any) => {
        if (!value) return null
        const num = parseFloat(value.toString())
        return isNaN(num) ? null : num
      }

      return {
        id: unit.id,
        unitId: unit.unitId,
        unitNumber: unit.unitNumber,
        unitDescription: unit.unitDescription,
        buildingId: unit.buildingId,
        buildingNumber: unit.buildingNumber,
        buildingName: unit.buildingName,
        floorplanId: unit.floorplanId,
        floorplanName: unit.floorplanName,
        adr1: unit.adr1,
        adr2: unit.adr2,
        city: unit.city,
        state: unit.state,
        zip: unit.zip,
        county: unit.county,
        country: unit.country,
        grossSqft: safeNumber(unit.grossSqft),
        rentableSqft: safeNumber(unit.rentableSqft),
        marketRent: safeNumber(unit.marketRent),
        maximumOccs: unit.maximumOccs,
        available: unit.available,
        availableDate: unit.availableDate,
        syncDate: unit.syncDate
      }
    })

    return NextResponse.json({
      success: true,
      property: {
        id: property.id,
        propertyName: property.propertyName,
        siteId: property.siteId
      },
      units: transformedUnits,
      totalCount: transformedUnits.length
    })

  } catch (error) {
    console.error('Error fetching units:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to view units' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while fetching units' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
} 