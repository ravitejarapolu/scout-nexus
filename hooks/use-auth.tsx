"use client"

import { createContext, useContext, useState, type ReactNode, useEffect } from "react"
import { useAuth as useWorkOSAuth } from '@workos-inc/authkit-nextjs/components'
import { AuthLoading } from "@/components/auth-loading"

interface User {
  username: string
  userType: string
  email?: string
  firstName?: string
  lastName?: string
  workosId?: string
  organizationId?: string
  profilePictureUrl?: string | null
}
interface AuthContextType {
  isAuthenticated: boolean
  user: User | null
  workosUser: any | null
  logout: () => void
  loading: boolean
  isManagerViewActive: boolean
  setIsManagerViewActive: (value: boolean) => void
  isPublicViewActive: boolean
  setIsPublicViewActive: (value: boolean) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Use WorkOS auth hook directly
  const { user: workosUser, loading, signOut } = useWorkOSAuth()
  const [user, setUser] = useState<User | null>(null)
  const [isManagerViewActive, setIsManagerViewActive] = useState(false)
  const [isPublicViewActive, setIsPublicViewActive] = useState(false)

  // Transform WorkOS user to Scout user format for compatibility
  useEffect(() => {
    if (workosUser) {
      const orgId = (workosUser as any).organizationId
      const transformedUser: User = {
        username: workosUser.email.split("@")[0],
        userType: orgId ? "organization" : "user",
        email: workosUser.email,
        firstName: workosUser.firstName || "",
        lastName: workosUser.lastName || "",
        organizationId: orgId || undefined,
        workosId: workosUser.id,
        profilePictureUrl: workosUser.profilePictureUrl || null,
      }
      setUser(transformedUser)
    } else {
      setUser(null)
    }
  }, [workosUser])

  // Load view settings from localStorage
  useEffect(() => {
    const storedManagerView = localStorage.getItem("scoutManagerView")
    const storedPublicView = localStorage.getItem("scoutPublicView")

    if (storedManagerView) {
      setIsManagerViewActive(JSON.parse(storedManagerView))
    }
    if (storedPublicView) {
      setIsPublicViewActive(JSON.parse(storedPublicView))
    }
  }, [])

  // Save view settings whenever they change
  useEffect(() => {
    localStorage.setItem("scoutManagerView", JSON.stringify(isManagerViewActive))
  }, [isManagerViewActive])

  useEffect(() => {
    localStorage.setItem("scoutPublicView", JSON.stringify(isPublicViewActive))
  }, [isPublicViewActive])

  const logout = async () => {
    try {
      // Clear Scout-specific data
      localStorage.removeItem("scoutUser")
      localStorage.removeItem("scoutManagerView")
      localStorage.removeItem("scoutPublicView")

      // Sign out from WorkOS
      await signOut()
    } catch (error) {
      console.error('Error during logout:', error)
      // Fallback: redirect to login manually
      window.location.href = '/login'
    }
  }

  const isAuthenticated = !!workosUser

  // Show loading only when WorkOS is loading
  if (loading) {
    return <AuthLoading />
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        workosUser,
        logout,
        loading,
        isManagerViewActive,
        setIsManagerViewActive,
        isPublicViewActive,
        setIsPublicViewActive
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
