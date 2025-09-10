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
      return NextResponse.json({
        success: true,
        syncStatuses: [],
        organizationExists: false
      })
    }

    // Get only sync status related fields for properties
    const properties = await prisma.property.findMany({
      where: { organizationId: org.id },
      select: {
        id: true,
        propertyName: true,
        locationId: true,
        lastSyncAt: true,
        syncStatus: true,
        lastBudgetSyncAt: true,
        budgetSyncStatus: true,
        isActive: true
      }
    })

    // Transform to lightweight sync status format
    const syncStatuses = properties.map(property => ({
      id: property.id,
      propertyName: property.propertyName,
      locationId: property.locationId,
      syncStatus: property.syncStatus,
      budgetSyncStatus: property.budgetSyncStatus,
      lastSyncAt: property.lastSyncAt ? property.lastSyncAt.toISOString() : null,
      lastBudgetSyncAt: property.lastBudgetSyncAt ? property.lastBudgetSyncAt.toISOString() : null,
      isActive: property.isActive,
      // Add computed status flags for easier frontend consumption
      isUnitSyncActive: property.syncStatus === 'syncing',
      isBudgetSyncActive: property.budgetSyncStatus === 'syncing',
      hasRecentUnitSync: property.lastSyncAt ? 
        (Date.now() - property.lastSyncAt.getTime()) < 24 * 60 * 60 * 1000 : false, // Within 24 hours
      hasRecentBudgetSync: property.lastBudgetSyncAt ? 
        (Date.now() - property.lastBudgetSyncAt.getTime()) < 24 * 60 * 60 * 1000 : false // Within 24 hours
    }))

    // Add summary statistics for quick overview
    const summary = {
      totalProperties: syncStatuses.length,
      activeUnitSyncs: syncStatuses.filter(p => p.isUnitSyncActive).length,
      activeBudgetSyncs: syncStatuses.filter(p => p.isBudgetSyncActive).length,
      propertiesWithRecentUnitSync: syncStatuses.filter(p => p.hasRecentUnitSync).length,
      propertiesWithRecentBudgetSync: syncStatuses.filter(p => p.hasRecentBudgetSync).length
    }

    return NextResponse.json({
      success: true,
      syncStatuses,
      summary,
      organizationExists: true,
      organizationId: org.id,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error fetching sync status:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to view sync status' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error while fetching sync status' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}

// Optional: Add a specific property sync status endpoint
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const propertyId = searchParams.get('propertyId')
    
    if (!propertyId) {
      return NextResponse.json(
        { error: 'Property ID is required' },
        { status: 400 }
      )
    }

    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Get sync status for specific property
    const property = await prisma.property.findFirst({
      where: { 
        id: propertyId,
        organizationId: org.id 
      },
      select: {
        id: true,
        propertyName: true,
        locationId: true,
        lastSyncAt: true,
        syncStatus: true,
        lastBudgetSyncAt: true,
        budgetSyncStatus: true,
        isActive: true
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    const syncStatus = {
      id: property.id,
      propertyName: property.propertyName,
      locationId: property.locationId,
      syncStatus: property.syncStatus,
      budgetSyncStatus: property.budgetSyncStatus,
      lastSyncAt: property.lastSyncAt ? property.lastSyncAt.toISOString() : null,
      lastBudgetSyncAt: property.lastBudgetSyncAt ? property.lastBudgetSyncAt.toISOString() : null,
      isActive: property.isActive,
      isUnitSyncActive: property.syncStatus === 'syncing',
      isBudgetSyncActive: property.budgetSyncStatus === 'syncing'
    }

    return NextResponse.json({
      success: true,
      syncStatus,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error fetching property sync status:', error)
    
    return NextResponse.json(
      { error: 'Internal server error while fetching property sync status' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}
