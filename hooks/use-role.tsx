"use client"

import { useAuth } from "@/hooks/use-auth"
import { useState, useEffect } from "react"

interface UserRoles {
  hasManageOrgRole: boolean
  roles: string[]
  organizationId?: string
  organizationMembership?: any
}

export const useRole = () => {
  const { user, workosUser } = useAuth()
  const [userRoles, setUserRoles] = useState<UserRoles>({
    hasManageOrgRole: false,
    roles: [],
    organizationId: undefined,
    organizationMembership: null
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch user roles from server-side API
  useEffect(() => {
    const fetchUserRoles = async () => {
      if (!user || !workosUser) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch('/api/auth/user-roles', {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch user roles: ${response.status}`)
        }

        const result = await response.json()
        
        if (result.success) {
          setUserRoles({
            hasManageOrgRole: result.data.hasManageOrgRole,
            roles: result.data.roles || [],
            organizationId: result.data.organizationId,
            organizationMembership: result.data.organizationMembership
          })
          setError(null)
        } else {
          throw new Error(result.error || 'Unknown error')
        }
      } catch (err) {
        console.error('Error fetching user roles:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
        
        // No fallback - rely entirely on WorkOS API
        setUserRoles({
          hasManageOrgRole: false,
          roles: [],
          organizationId: undefined,
          organizationMembership: null
        })
      } finally {
        setLoading(false)
      }
    }

    fetchUserRoles()
  }, [user, workosUser])

  const hasRole = (role: string) => {
    switch (role) {
      case 'manage:org':
        return userRoles.hasManageOrgRole
      case 'admin':
        return userRoles.roles.includes('admin') || userRoles.roles.includes('owner')
      case 'manager':
        return userRoles.roles.includes('manager') || userRoles.roles.includes('admin') || userRoles.roles.includes('owner')
      default:
        return userRoles.roles.includes(role)
    }
  }

  const hasAnyRole = (roles: string[]) => {
    return roles.some(role => hasRole(role))
  }

  const hasAllRoles = (roles: string[]) => {
    return roles.every(role => hasRole(role))
  }

  const canManageOrg = () => {
    return userRoles.hasManageOrgRole
  }

  return {
    hasRole,
    hasAnyRole,
    hasAllRoles,
    canManageOrg,
    isAdmin: () => hasRole('admin'),
    isManager: () => hasRole('manager'),
    // Additional data
    loading,
    error,
    roles: userRoles.roles,
    organizationId: userRoles.organizationId,
    organizationMembership: userRoles.organizationMembership
  }
} 