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
export async function POST(request: NextRequest) {
    try {
        // Authenticate user with org-admin role
        const { user, organizationId, organization } = await authenticateWithRole(
            request, 
            ['org-admin']
        )

        // Ensure organization exists
        const org = organization || await ensureOrganization(organizationId!)
        const prisma = getPrisma()

        // Check if organization is already syncing GL codes
        if (org.glCodesSyncStatus === 'syncing') {
            return NextResponse.json(
                { error: 'GL codes are already being synced' },
                { status: 409 }
            )
        }

        // Update organization GL codes sync status to syncing
        await prisma.organization.update({
            where: { id: org.id },
            data: { 
                glCodesSyncStatus: 'syncing',
                lastGlCodesSyncAt: new Date()
            }
        })

        // Trigger the Inngest function
        const eventId = await inngest.send({
            name: "sync.glcodes",
            data: {
                organizationId: org.id
            }
        })

        return NextResponse.json({
            success: true,
            message: 'GL codes sync started',
            data: {
                eventId: eventId,
                organizationId: org.id
            }
        })

    } catch (error) {
        console.error('Error triggering GL codes sync:', error)
        
        // Handle authentication errors
        if (error instanceof Error && error.message.includes('Unauthorized')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }
        
        if (error instanceof Error && error.message.includes('Insufficient permissions')) {
            return NextResponse.json(
                { error: 'Insufficient permissions to sync GL codes' },
                { status: 403 }
            )
        }
        
        return NextResponse.json(
            { error: 'Internal server error while triggering GL codes sync' },
            { status: 500 }
        )
    } finally {
        await cleanup()
    }
} 