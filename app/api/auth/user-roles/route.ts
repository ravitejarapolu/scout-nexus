import { NextRequest, NextResponse } from 'next/server'
import { authkit } from '@workos-inc/authkit-nextjs'
import { WorkOS } from '@workos-inc/node'

const workos = new WorkOS(process.env.WORKOS_API_KEY)

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user from WorkOS
    const { session } = await authkit(request)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const user = session.user
    const userId = user.id
    const organizationId = (user as any).organizationId

    // Debug logging (remove in production)
    // console.log('=== USER ROLES API DEBUG ===', { userId, email: user.email, organizationId })

    // Initialize roles response
    let hasManageOrgRole = false
    let userRoles: string[] = []
    let organizationMembership = null

        try {
      // Check if user has any organization memberships
      const memberships = await workos.userManagement.listOrganizationMemberships({
        userId
      })
      
      // Check all memberships for manage org roles
      for (const membership of memberships.data) {
        if (membership.role) {
          userRoles.push(membership.role.slug)
          
          if (membership.role.slug === 'otg-admin' || 
              membership.role.slug === 'org-admin' ||
              membership.role.slug === 'admin' || 
              membership.role.slug === 'owner') {
            hasManageOrgRole = true
            organizationMembership = membership
            break
          }
        }
      }
    } catch (workosError) {
      console.error('WorkOS API error:', workosError)
      // If WorkOS API fails, deny access - no fallback
      hasManageOrgRole = false
      userRoles = []
    }

        const responseData = {
      success: true,
      data: {
        userId,
        email: user.email,
        organizationId,
        hasManageOrgRole,
        roles: userRoles,
        organizationMembership: organizationMembership ? {
          id: organizationMembership.id,
          organizationId: organizationMembership.organizationId,
          role: organizationMembership.role ? {
            slug: organizationMembership.role.slug
          } : null
        } : null
      }
    }
    
    return NextResponse.json(responseData)

  } catch (error) {
    console.error('Error checking user roles:', error)
    return NextResponse.json(
      { error: 'Internal server error during role check' },
      { status: 500 }
    )
  }
} 