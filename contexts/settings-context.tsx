"use client"

import { createContext, useContext, useEffect, useState } from "react"

export interface UserSettings {
  avatar: string
  fullName: string
  email: string
  phone: string
  timezone: string
  language: string
  currency: string
  dateFormat: string
  fontSize: number
  theme: "light" | "dark" | "system"
  layout: "default" | "compact" | "expanded"
  userType: "standard" | "enterprise"
  pmsDaysThreshold: number
  invoiceMatchThreshold: number
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
    accountActivity: boolean
    newFeatures: boolean
    marketing: boolean
    frequency: "real-time" | "daily" | "weekly"
    quietHoursStart: string
    quietHoursEnd: string
  }
  privacy: {
    analyticsSharing: boolean
    personalizedAds: boolean
    visibility: "public" | "private"
    dataRetention: "6-months" | "1-year" | "2-years" | "indefinite"
  }
}

const defaultSettings: UserSettings = {
  avatar: "/clk-logo.svg",
  fullName: "CLK Multifamily Management",
  email: "clk@clkmm.com",
  phone: "+1 (555) 123-4567",
  timezone: "utc-8",
  language: "en",
  currency: "usd",
  dateFormat: "mm-dd-yyyy",
  fontSize: 16,
  theme: "system",
  layout: "default",
  userType: "standard",
  pmsDaysThreshold: 5,
  invoiceMatchThreshold: 85,
  notifications: {
    email: true,
    push: true,
    sms: false,
    accountActivity: true,
    newFeatures: true,
    marketing: false,
    frequency: "real-time",
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
  },
  privacy: {
    analyticsSharing: true,
    personalizedAds: false,
    visibility: "public",
    dataRetention: "1-year",
  },
}

interface SettingsContextType {
  settings: UserSettings
  updateSettings: (newSettings: Partial<UserSettings>) => void
  updateNotificationSettings: (settings: Partial<UserSettings["notifications"]>) => void
  updatePrivacySettings: (settings: Partial<UserSettings["privacy"]>) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(() => {
    // Try to load settings from localStorage during initialization
    if (typeof window !== "undefined") {
      const savedSettings = localStorage.getItem("userSettings")
      const scoutUser = localStorage.getItem("scoutUser")
      
      let userTypeFromScoutUser = "standard"
      if (scoutUser) {
        try {
          const parsedScoutUser = JSON.parse(scoutUser)
          if (parsedScoutUser.userType === "enterprise") {
            userTypeFromScoutUser = "enterprise"
          }
        } catch (e) {
          console.warn("Failed to parse scoutUser from localStorage")
        }
      }
      
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings)
        // Always use userType from scoutUser as the source of truth
        parsedSettings.userType = userTypeFromScoutUser
        return parsedSettings
      }
      
      // If no saved settings, use defaults with userType from scoutUser
      return { ...defaultSettings, userType: userTypeFromScoutUser }
    }
    return defaultSettings
  })

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("userSettings", JSON.stringify(settings))
  }, [settings])

  // Sync userType changes with scoutUser in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const scoutUser = localStorage.getItem("scoutUser")
      if (scoutUser) {
        try {
          const parsedScoutUser = JSON.parse(scoutUser)
          // Only update if userType has actually changed
          if (parsedScoutUser.userType !== settings.userType) {
            const updatedScoutUser = { ...parsedScoutUser, userType: settings.userType }
            localStorage.setItem("scoutUser", JSON.stringify(updatedScoutUser))
            
            // Dispatch custom event to notify other components after render is complete
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent("scoutUserUpdated", {
                detail: { user: updatedScoutUser }
              }))
            }, 0)
          }
        } catch (e) {
          console.warn("Failed to update scoutUser in localStorage")
        }
      }
    }
  }, [settings.userType])

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }))
  }

  const updateNotificationSettings = (notificationSettings: Partial<UserSettings["notifications"]>) => {
    setSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...notificationSettings },
    }))
  }

  const updatePrivacySettings = (privacySettings: Partial<UserSettings["privacy"]>) => {
    setSettings((prev) => ({
      ...prev,
      privacy: { ...prev.privacy, ...privacySettings },
    }))
  }

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        updateNotificationSettings,
        updatePrivacySettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider")
  }
  return context
}
