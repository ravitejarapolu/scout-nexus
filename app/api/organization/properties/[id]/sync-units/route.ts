import { NextResponse, NextRequest } from "next/server";
import { inngest } from "@/inngest/client"; // Import our client
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from "@/lib/workos-auth";

export const dynamic = "force-dynamic";

// Create a simple async Next.js API route handler
export async function POST(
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

        // Check if property exists and belongs to this organization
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

        // Check if property is already syncing
        if (property.syncStatus === 'syncing') {
            return NextResponse.json(
                { error: 'Units are already being synced for this property' },
                { status: 409 }
            )
        }

        // Update property sync status to syncing
        await prisma.property.update({
            where: { id: propertyId },
            data: { 
                syncStatus: 'syncing',
                lastSyncAt: new Date()
            }
        })

        // Trigger the Inngest function
        const eventId = await inngest.send({
            name: "sync.units",
            data: {
                organizationId: org.id,
                propertyId: propertyId
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Units sync started',
            data: {
                eventId: eventId,
                propertyId: propertyId,
                propertyName: property.propertyName
            }
        })

    } catch (error) {
        console.error('Error triggering units sync:', error)
        
        // Handle authentication errors
        if (error instanceof Error && error.message.includes('Unauthorized')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }
        
        if (error instanceof Error && error.message.includes('Insufficient permissions')) {
            return NextResponse.json(
                { error: 'Insufficient permissions to sync units' },
                { status: 403 }
            )
        }
        
        return NextResponse.json(
            { error: 'Internal server error while triggering units sync' },
            { status: 500 }
        )
    } finally {
        await cleanup()
    }
}
 