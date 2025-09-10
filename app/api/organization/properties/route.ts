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

    // Check if organization exists in our database
    if (!org) {
      // No organization found, no properties exist
      return NextResponse.json({
        success: true,
        properties: [],
        organizationExists: false
      })
    }

    // Get properties for this organization with unit counts and address fields
    const properties = await prisma.property.findMany({
      where: { organizationId: org.id },
      select: {
        id: true,
        propertyName: true,
        locationId: true,
        rpId: true,
        siteId: true,
        lastSyncAt: true,
        syncStatus: true,
        lastBudgetSyncAt: true,
        budgetSyncStatus: true,
        isActive: true,
        adr1: true,
        adr2: true,
        city: true,
        state: true,
        zip: true,
        county: true,
        country: true,
        _count: {
          select: {
            units: true
          }
        }
      }
    })

    // Transform the data to include unitCount and address fields
    const propertiesWithUnitCount = properties.map(property => ({
      id: property.id,
      propertyName: property.propertyName,
      locationId: property.locationId,
      rpId: property.rpId,
      siteId: property.siteId,
      lastSync: property.lastSyncAt ? property.lastSyncAt.toISOString() : undefined,
      lastSyncAt: property.lastSyncAt ? property.lastSyncAt.toISOString() : undefined,
      syncStatus: property.syncStatus,
      lastBudgetSyncAt: property.lastBudgetSyncAt ? property.lastBudgetSyncAt.toISOString() : undefined,
      budgetSyncStatus: property.budgetSyncStatus,
      isSynced: !!property.lastSyncAt,
      unitCount: property._count.units,
      adr1: property.adr1,
      adr2: property.adr2,
      city: property.city,
      state: property.state,
      zip: property.zip,
      county: property.county,
      country: property.country
    }))

    return NextResponse.json({
      success: true,
      properties: propertiesWithUnitCount,
      organizationExists: true,
      organizationId: org.id
    })

  } catch (error) {
    console.error('Error fetching organization properties:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to view organization properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while fetching properties' },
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
    const { csvData } = body

    if (!csvData) {
      return NextResponse.json(
        { error: 'CSV data is required' },
        { status: 400 }
      )
    }

    // Parse CSV data
    const lines = csvData.trim().split('\n')
    if (lines.length < 2) {
      return NextResponse.json(
        { error: 'CSV must have at least a header row and one data row' },
        { status: 400 }
      )
    }

    const headers = lines[0].split(',').map((h: string) => h.trim())
    const dataRows = lines.slice(1).filter((line: string) => line.trim().length > 0)

    // Validate required headers
    const requiredHeaders = ['LOCATION_ID', 'REALPAGE_ID', 'ONESITE_ID', 'PROPERTY_NAME']
    const missingHeaders = requiredHeaders.filter(header => !headers.includes(header))
    
    if (missingHeaders.length > 0) {
      return NextResponse.json(
        { error: `Missing required headers: ${missingHeaders.join(', ')}` },
        { status: 400 }
      )
    }

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Check if properties already exist for this organization
    const existingProperties = await prisma.property.findMany({
      where: { organizationId: org.id }
    })

    if (existingProperties.length > 0) {
      return NextResponse.json(
        { error: 'Properties already exist for this organization. Cannot perform bulk upload.' },
        { status: 409 }
      )
    }

    // Parse and create properties
    const propertiesToCreate = dataRows.map((line: string) => {
      const values = line.split(',').map((v: string) => v.trim())
      const propertyData: any = {}
      
      headers.forEach((header: string, index: number) => {
        switch (header) {
          case 'LOCATION_ID':
            propertyData.locationId = values[index]
            break
          case 'REALPAGE_ID':
            propertyData.rpId = values[index]
            break
          case 'ONESITE_ID':
            propertyData.siteId = values[index]
            break
          case 'PROPERTY_NAME':
            propertyData.propertyName = values[index]
            break
        }
      })
      
      return {
        ...propertyData,
        organizationId: org.id
      }
    })

    // Create properties in database
    const createdProperties = await prisma.property.createMany({
      data: propertiesToCreate
    })

    return NextResponse.json({
      success: true,
      message: `Successfully created ${createdProperties.count} properties`,
      count: createdProperties.count
    })

  } catch (error) {
    console.error('Error creating properties:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to manage organization properties' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while creating properties' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}