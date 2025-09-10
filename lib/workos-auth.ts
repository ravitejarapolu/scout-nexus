import { WorkOS } from '@workos-inc/node'
import { authkit } from '@workos-inc/authkit-nextjs'
import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'

// Singleton instances
let workosInstance: WorkOS | null = null
let prismaInstance: PrismaClient | null = null

// Get singleton instances
export const getWorkOS = () => {
  if (!workosInstance) {
    workosInstance = new WorkOS(process.env.WORKOS_API_KEY)
  }
  return workosInstance
}

export const getPrisma = () => {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient()
  }
  return prismaInstance
}

// Role types - extend these based on your WorkOS configuration
export type RoleType = 
  | 'org-admin' 
  | 'org-member' 
  | 'property-manager' 
  | 'accountant' 
  | 'viewer'
  | 'finance-manager'
  | 'operations-manager'

// Permission levels
export const PERMISSIONS = {
  // Full access - can manage everything
  ADMIN: ['org-admin'],
  
  // Financial management
  FINANCE: ['org-admin', 'finance-manager', 'accountant'],
  
  // Property management
  PROPERTY: ['org-admin', 'property-manager', 'operations-manager'],
  
  // Read-only access
  VIEWER: ['org-admin', 'org-member', 'property-manager', 'accountant', 'viewer', 'finance-manager', 'operations-manager'],
  
  // No restrictions - any authenticated user
  ANY: []
} as const

// Authentication result interface
export interface AuthResult {
  user: any
  organizationId: string | null
  organization: any | null
  hasRole: boolean
  roles: string[]
}

// Role checking interface
export interface RoleCheckResult {
  hasRole: boolean
  organizationId: string | null
  organization: any | null
  roles: string[]
}

/**
 * Authenticate user and get basic session info
 */
export async function authenticateUser(request: NextRequest) {
  const { session } = await authkit(request)
  
  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  return session.user
}

/**
 * Check if user has any of the specified roles
 */
export async function checkUserRoles(
  request: NextRequest, 
  requiredRoles: RoleType[] = ['org-admin']
): Promise<RoleCheckResult> {
  try {
    const user = await authenticateUser(request)
    const workos = getWorkOS()
    const prisma = getPrisma()

    // Get user's organization memberships
    const memberships = await workos.userManagement.listOrganizationMemberships({
      userId: user.id
    })

    if (memberships.data.length === 0) {
      return {
        hasRole: false,
        organizationId: null,
        organization: null,
        roles: []
      }
    }

    // Check all memberships for required roles
    let hasRequiredRole = false
    let organizationId = null
    const userRoles: string[] = []

    for (const membership of memberships.data) {
      if (membership.role && membership.status === 'active') {
        const roleSlug = membership.role.slug
        userRoles.push(roleSlug)
        
        if (requiredRoles.includes(roleSlug as RoleType)) {
          hasRequiredRole = true
          organizationId = membership.organizationId
          break
        }
      }
    }

    // If no specific role required, use the first organization
    if (!hasRequiredRole && requiredRoles.length === 0) {
      organizationId = memberships.data[0].organizationId
      hasRequiredRole = true
    }

    // Get organization from database
    let organization = null
    if (organizationId) {
      organization = await prisma.organization.findFirst({
        where: { workOSOrgId: organizationId }
      })
    }

    return {
      hasRole: hasRequiredRole,
      organizationId,
      organization,
      roles: userRoles
    }
  } catch (error) {
    console.error('Error checking user roles:', error)
    return {
      hasRole: false,
      organizationId: null,
      organization: null,
      roles: []
    }
  }
}

/**
 * Full authentication with role checking and organization validation
 */
export async function authenticateWithRole(
  request: NextRequest,
  requiredRoles: RoleType[] = ['org-admin']
): Promise<AuthResult> {
  const user = await authenticateUser(request)
  const roleCheck = await checkUserRoles(request, requiredRoles)

  if (!roleCheck.hasRole) {
    throw new Error(`Insufficient permissions. Required roles: ${requiredRoles.join(', ')}`)
  }

  return {
    user,
    organizationId: roleCheck.organizationId,
    organization: roleCheck.organization,
    hasRole: roleCheck.hasRole,
    roles: roleCheck.roles
  }
}

/**
 * Create organization if it doesn't exist
 */
export async function ensureOrganization(organizationId: string, orgName?: string) {
  const prisma = getPrisma()
  const workos = getWorkOS()

  let organization = await prisma.organization.findFirst({
    where: { workOSOrgId: organizationId }
  })

  if (!organization) {
    // Get organization name from WorkOS if not provided
    let name = orgName || 'Unnamed Organization'
    if (!orgName && organizationId) {
      try {
        const workosOrg = await workos.organizations.getOrganization(organizationId)
        name = workosOrg.name
      } catch (error) {
        console.log('Could not fetch organization name from WorkOS:', error)
      }
    }

    // Create organization
    organization = await prisma.organization.create({
      data: {
        name,
        workOSOrgId: organizationId,
        isActive: true
      }
    })
  }

  return organization
}

/**
 * Cleanup function to disconnect Prisma
 */
export async function cleanup() {
  if (prismaInstance) {
    await prismaInstance.$disconnect()
    prismaInstance = null
  }
}

/**
 * Example usage patterns for different permission levels:
 * 
 * // Admin only route
 * const { user, organizationId, organization } = await authenticateWithRole(request, PERMISSIONS.ADMIN)
 * 
 * // Finance team route
 * const { user, organizationId, organization } = await authenticateWithRole(request, PERMISSIONS.FINANCE)
 * 
 * // Property management route
 * const { user, organizationId, organization } = await authenticateWithRole(request, PERMISSIONS.PROPERTY)
 * 
 * // Read-only route
 * const { user, organizationId, organization } = await authenticateWithRole(request, PERMISSIONS.VIEWER)
 * 
 * // Any authenticated user
 * const { user, organizationId, organization } = await authenticateWithRole(request, PERMISSIONS.ANY)
 */ 