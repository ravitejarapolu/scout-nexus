import { NextRequest, NextResponse } from 'next/server';
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth';
import { inngest } from '@/inngest/client';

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

    const { id: propertyId } = await params

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Find the property
    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        organizationId: org.id
      }
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    // Check if budget sync is already in progress
    if (property.budgetSyncStatus === 'syncing') {
      return NextResponse.json({
        error: 'Budget sync is already in progress for this property'
      }, { status: 409 });
    }

    // Update property budget sync status to syncing
    await prisma.property.update({
      where: { id: propertyId },
      data: {
        budgetSyncStatus: 'syncing',
        lastBudgetSyncAt: new Date()
      }
    });

    // Trigger the budget sync Inngest function
    console.log('🚀 Sending Inngest sync.budget event for property:', propertyId)
    console.log('📊 Event data:', {
      organizationId: org.id,
      propertyId: propertyId,
      locationId: property.locationId
    })

    const eventId = await inngest.send({
      name: "sync.budget",
      data: {
        organizationId: org.id,
        propertyId: propertyId,
        locationId: property.locationId
      }
    })

    console.log('✅ Inngest event sent successfully with ID:', eventId)

    return NextResponse.json({
      success: true,
      message: 'Budget sync started successfully',
      data: {
        eventId: eventId,
        propertyId: propertyId,
        propertyName: property.propertyName
      }
    })

  } catch (error) {
    console.error('❌ Error in budget sync route:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Only organization administrators can sync budget data.' },
        { status: 403 }
      )
    }
    
    // If there was an error, reset the sync status
    try {
      const prisma = getPrisma()
      await prisma.property.update({
        where: { id: params.id },
        data: {
          budgetSyncStatus: 'idle'
        }
      })
    } catch (resetError) {
      console.error('Failed to reset budget sync status:', resetError)
    }
    
    return NextResponse.json(
      { error: 'Failed to start budget sync' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}