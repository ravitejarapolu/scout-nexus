import { useState, useEffect } from 'react'
import { useAuth } from './use-auth'

export interface OrganizationUser {
  id: string
  email: string
  firstName: string
  lastName: string
  profilePictureUrl?: string
  role: string
}

export const useOrganizationUsers = () => {
  const { user } = useAuth()
  const [users, setUsers] = useState<OrganizationUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = async () => {
    if (!user) return

    try {
      setLoading(true)
      const response = await fetch('/api/organization/users', {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        setUsers(result.users || [])
        setError(null)
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err) {
      console.error('Error fetching organization users:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [user])

  return {
    users,
    loading,
    error,
    refresh: fetchUsers
  }
}
