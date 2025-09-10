"use client"

import { useState, useEffect } from 'react'
import { useAuth } from './use-auth'
import { useRole } from './use-role'

export interface UserProperty {
  id: string
  propertyName: string
  locationId: string
  rpId?: string
  siteId?: string
  address?: string
  city?: string
  state?: string
  zip?: string
  isActive: boolean
  assignedAt: string
}

export interface UserPropertyAssignment {
  id: string
  userId: string
  propertyId: string
  assignedBy: string
  assignedAt: string
  isActive: boolean
  property: {
    id: string
    propertyName: string
    locationId: string
  }
}

export const useUserProperties = () => {
  const { user } = useAuth()
  const { canManageOrg } = useRole()
  const [userProperties, setUserProperties] = useState<UserProperty[]>([])
  const [allAssignments, setAllAssignments] = useState<UserPropertyAssignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isOrgAdmin = canManageOrg()

  // Fetch user's assigned properties
  const fetchUserProperties = async () => {
    if (!user) return

    try {
      setLoading(true)
      const response = await fetch('/api/user/properties', {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch user properties: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        setUserProperties(result.properties || [])
        setError(null)
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error fetching user properties:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  // Fetch all user-property assignments (org-admin only)
  const fetchAllAssignments = async () => {
    if (!isOrgAdmin) return

    try {
      setLoading(true)
      const response = await fetch('/api/organization/user-properties', {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch all assignments: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        setAllAssignments(result.userProperties || [])
        setError(null)
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error fetching all assignments:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  // Assign property to user (org-admin only)
  const assignPropertyToUser = async (userId: string, propertyId: string) => {
    if (!isOrgAdmin) {
      throw new Error('Insufficient permissions')
    }

    try {
      const response = await fetch('/api/organization/user-properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId, propertyId }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to assign property: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Refresh the assignments list
        await fetchAllAssignments()
        return result.userProperty
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error assigning property to user:', err)
      throw err
    }
  }

  // Update user-property assignment (org-admin only)
  const updateAssignment = async (assignmentId: string, updates: Partial<UserPropertyAssignment>) => {
    if (!isOrgAdmin) {
      throw new Error('Insufficient permissions')
    }

    try {
      const response = await fetch(`/api/organization/user-properties/${assignmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to update assignment: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Refresh the assignments list
        await fetchAllAssignments()
        return result.userProperty
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error updating assignment:', err)
      throw err
    }
  }

  // Remove user-property assignment (org-admin only)
  const removeAssignment = async (assignmentId: string) => {
    if (!isOrgAdmin) {
      throw new Error('Insufficient permissions')
    }

    try {
      const response = await fetch(`/api/organization/user-properties/${assignmentId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to remove assignment: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Refresh the assignments list
        await fetchAllAssignments()
        return true
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error removing assignment:', err)
      throw err
    }
  }

  // Load data based on user role
  useEffect(() => {
    if (user) {
      if (isOrgAdmin) {
        fetchAllAssignments()
      } else {
        fetchUserProperties()
      }
    }
  }, [user, isOrgAdmin])

  return {
    userProperties,
    allAssignments,
    loading,
    error,
    isOrgAdmin,
    fetchUserProperties,
    fetchAllAssignments,
    assignPropertyToUser,
    updateAssignment,
    removeAssignment,
    refresh: isOrgAdmin ? fetchAllAssignments : fetchUserProperties
  }
}
