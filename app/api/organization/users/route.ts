import { NextRequest, NextResponse } from 'next/server'
import { authenticateWithRole } from '@/lib/workos-auth'
import { getWorkOS } from '@/lib/workos-auth'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Starting user fetch request...')
    
    // Authenticate user and check if they have org-admin role
    console.log('🔐 Authenticating user...')
    const { user, organizationId } = await authenticateWithRole(request, ['org-admin'])
    
    console.log('✅ User authenticated:', { userId: user?.id, organizationId })
    
    if (!organizationId) {
      console.log('❌ No organization ID found')
      return NextResponse.json(
        { success: false, error: 'User not associated with an organization' },
        { status: 400 }
      )
    }

    const workos = getWorkOS()
    console.log('🔧 WorkOS instance created, fetching organization memberships for org:', organizationId)
    
    // Get all organization memberships for the current organization
    const memberships = await workos.userManagement.listOrganizationMemberships({
      organizationId: organizationId
    })

    console.log('📋 Organization memberships fetched:', { count: memberships.data.length })
    
    // Log the first membership to see the structure
    if (memberships.data.length > 0) {
      console.log('🔍 First membership structure:', JSON.stringify(memberships.data[0], null, 2))
    }

    // Extract user information from memberships
    const users = await Promise.all(memberships.data.map(async (membership: any) => {
      console.log('👤 Processing membership:', { 
        membershipId: membership.id,
        userId: membership.userId, 
        organizationId: membership.organizationId,
        role: membership.role,
        status: membership.status
      })
      
      try {
        // Fetch individual user details using the userId
        const userDetails = await workos.userManagement.getUser(membership.userId)
        console.log('👤 User details fetched:', {
          userId: userDetails.id,
          email: userDetails.email,
          firstName: userDetails.firstName,
          lastName: userDetails.lastName
        })
        
        return {
          id: membership.userId,
          email: userDetails.email || 'No email',
          firstName: userDetails.firstName || 'Unknown',
          lastName: userDetails.lastName || 'User',
          profilePictureUrl: userDetails.profilePictureUrl,
          role: membership.role || 'org-member'
        }
      } catch (userError) {
        console.error('❌ Error fetching user details for', membership.userId, ':', userError)
        // Fallback to basic membership data
        return {
          id: membership.userId,
          email: 'Error loading user',
          firstName: 'Unknown',
          lastName: 'User',
          profilePictureUrl: undefined,
          role: membership.role || 'org-member'
        }
      }
    }))

    console.log('✅ Users processed successfully:', { count: users.length })

    return NextResponse.json({
      success: true,
      users
    })

  } catch (error) {
    console.error('💥 Error in /api/organization/users:', error)
    
    // Log more details about the error
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      })
    }
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch organization users',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
