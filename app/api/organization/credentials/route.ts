import { NextRequest, NextResponse } from 'next/server'
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth'

export async function POST(request: NextRequest) {
    try {
        // Authenticate user with org-admin role
        const { user, organizationId, organization } = await authenticateWithRole(
            request, 
            ['org-admin']
        )

        const data = await request.json()

        // Ensure organization exists (will create if needed)
        const org = organization || await ensureOrganization(organizationId!)
        const prisma = getPrisma()

        // Check if credentials already exist for this organization
        const existingCredential = await prisma.apiCredential.findFirst({
            where: { 
                organizationId: org.id,
                isActive: true 
            }
        })

        if (existingCredential) {
            return NextResponse.json(
                { error: 'Credentials already exist for this organization. Use PATCH to update.' },
                { status: 409 }
            )
        }

        // Save new API credentials
        const apiCredential = await prisma.apiCredential.create({
            data: {
                organizationId: org.id,
                credentialName: data.credential_name || 'default',
                apikeyEnt: data.apikey_ent,
                apikeyAcc: data.apikey_acc,
                userId: data.user_id,
                userPass: data.user_pass,
                companyId: data.company_id,
                pmcid: data.pmcid,
                providerId: data.provider_id,
                isActive: true
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Credentials saved successfully',
            data: {
                organizationId: org.id,
                credentialId: apiCredential.id,
                credentialName: apiCredential.credentialName
            }
        })

    } catch (error) {
        console.error('Error saving credentials:', error)
        
        // Handle authentication errors
        if (error instanceof Error && error.message.includes('Unauthorized')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }
        
        if (error instanceof Error && error.message.includes('Insufficient permissions')) {
            return NextResponse.json(
                { error: 'Insufficient permissions to manage organization credentials' },
                { status: 403 }
            )
        }
        
        return NextResponse.json(
            { error: 'Internal server error while saving credentials' },
            { status: 500 }
        )
    } finally {
        await cleanup()
    }
}

export async function PATCH(request: NextRequest) {
    try {
        // Authenticate user with org-admin role
        const { user, organizationId, organization } = await authenticateWithRole(
            request, 
            ['org-admin']
        )

        const data = await request.json()

        // Ensure organization exists
        const org = organization || await ensureOrganization(organizationId!)
        const prisma = getPrisma()

        // Find existing active credential
        const existingCredential = await prisma.apiCredential.findFirst({
            where: { 
                organizationId: org.id,
                isActive: true
            }
        })

        if (!existingCredential) {
            return NextResponse.json(
                { error: 'No credentials found to update' },
                { status: 404 }
            )
        }

        // Update the existing credential
        const updatedCredential = await prisma.apiCredential.update({
            where: { id: existingCredential.id },
            data: {
                credentialName: data.credential_name || existingCredential.credentialName,
                apikeyEnt: data.apikey_ent || existingCredential.apikeyEnt,
                apikeyAcc: data.apikey_acc || existingCredential.apikeyAcc,
                userId: data.user_id || existingCredential.userId,
                userPass: data.user_pass || existingCredential.userPass,
                companyId: data.company_id || existingCredential.companyId,
                pmcid: data.pmcid || existingCredential.pmcid,
                providerId: data.provider_id || existingCredential.providerId,
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Credentials updated successfully',
            data: {
                organizationId: org.id,
                credentialId: updatedCredential.id,
                credentialName: updatedCredential.credentialName
            }
        })

    } catch (error) {
        console.error('Error updating credentials:', error)
        
        // Handle authentication errors
        if (error instanceof Error && error.message.includes('Unauthorized')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }
        
        if (error instanceof Error && error.message.includes('Insufficient permissions')) {
            return NextResponse.json(
                { error: 'Insufficient permissions to manage organization credentials' },
                { status: 403 }
            )
        }
        
        return NextResponse.json(
            { error: 'Internal server error while updating credentials' },
            { status: 500 }
        )
    } finally {
        await cleanup()
    }
}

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

        // Get organization and its active credentials
        const organizationWithCredentials = await prisma.organization.findFirst({
            where: { workOSOrgId: organizationId },
            include: {
                apiCredentials: {
                    where: { isActive: true },
                    select: {
                        id: true,
                        credentialName: true,
                        createdAt: true,
                        lastUsedAt: true,
                        // Return all data for editing
                        apikeyEnt: true,
                        apikeyAcc: true,
                        userId: true,
                        userPass: true, // Include password for editing
                        companyId: true,
                        pmcid: true,
                        providerId: true
                    }
                }
            }
        })

        console.log('GET /credentials - organizationId:', organizationId)
        console.log('GET /credentials - organization found:', !!organizationWithCredentials)
        console.log('GET /credentials - credentials count:', organizationWithCredentials?.apiCredentials?.length || 0)

        return NextResponse.json({
            success: true,
            data: {
                organization: {
                    id: organizationWithCredentials?.id || org.id,
                    name: organizationWithCredentials?.name || org.name,
                    createdAt: organizationWithCredentials?.createdAt || org.createdAt
                },
                credentials: organizationWithCredentials?.apiCredentials || []
            }
        })

    } catch (error) {
        console.error('Error retrieving credentials:', error)
        
        // Handle authentication errors
        if (error instanceof Error && error.message.includes('Unauthorized')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }
        
        if (error instanceof Error && error.message.includes('Insufficient permissions')) {
            return NextResponse.json(
                { error: 'Insufficient permissions to view organization credentials' },
                { status: 403 }
            )
        }
        
        return NextResponse.json(
            { error: 'Internal server error while retrieving credentials' },
            { status: 500 }
        )
    } finally {
        await cleanup()
    }
} 