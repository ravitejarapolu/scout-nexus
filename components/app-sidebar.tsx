"use client"

import * as React from "react"
import {
  Home,
  BarChart2,
  ShoppingCart,
  Brain,
  FileText,
  Layers,
  Receipt,
  Building2,
  Settings,
  HelpCircle,
  Bell,
  TrendingUp,
  DollarSign,
  LogOut,
  ChevronsUpDown,
  Plus,


} from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects" 
import { NavUser } from "@/components/nav-user"
import { PropertySwitcher } from "@/components/property-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,

} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { useRole } from "@/hooks/use-role"
import { useSettings } from "@/contexts/settings-context"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { logout, workosUser, user, isPublicViewActive } = useAuth()
  const { canManageOrg, loading: rolesLoading } = useRole()
  const { settings } = useSettings()
  const totalSavings = 10678.98

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  // Use WorkOS user data if available, fallback to settings
  const displayName = workosUser?.firstName && workosUser?.lastName 
    ? `${workosUser.firstName} ${workosUser.lastName}`
    : user?.username || settings.fullName

  const displayEmail = workosUser?.email || user?.email || settings.email

  const avatarFallback = workosUser?.firstName && workosUser?.lastName 
    ? `${workosUser.firstName[0]}${workosUser.lastName[0]}`
    : displayName.split(" ").map((n) => n[0]).join("")

  const userData = {
    name: displayName,
    email: displayEmail,
    avatar: settings.avatar || "/placeholder.jpg",
  }

  // Navigation items for authenticated users
  const navMain = [
    {
      title: "Main",
      items: [
        {
          title: "Dashboard",
          url: "/",
          icon: Home,
          isActive: pathname === "/",
        },
        {
          title: "Analytics", 
          url: "/analytics",
          icon: BarChart2,
          isActive: pathname === "/analytics",
        },
        {
          title: "Marketplace",
          url: "/marketplace", 
          icon: ShoppingCart,
          isActive: pathname === "/marketplace",
        },
        {
          title: "AI Search",
          url: "/ai-search",
          icon: Brain,
          isActive: pathname === "/ai-search",
        },
      ]
    },
    {
      title: "Operations",
      items: [
        {
          title: "Workbench",
          url: "/purchase-orders",
          icon: FileText,
          isActive: pathname.startsWith("/purchase-orders"),
        },
        {
          title: "PO Tracking", 
          url: "/batches",
          icon: Layers,
          isActive: pathname.startsWith("/batches"),
        },
        {
          title: "Invoices",
          url: "/invoices?tab=matched",
          icon: Receipt, 
          isActive: pathname.startsWith("/invoices"),
        },
        {
          title: "Notifications",
          url: "/notifications",
          icon: Bell,
          isActive: pathname === "/notifications",
        },
      ]
    }
  ]

  // Add organization management section for users with manage:org role
  if (!isPublicViewActive && !rolesLoading && canManageOrg()) {
    navMain.push({
      title: "Management",
      items: [
        {
          title: "Organization",
          url: "/organization", 
          icon: Building2,
          isActive: pathname.startsWith("/organization"),
        },
      ]
    })
  }

  // Public navigation items
  const publicNavMain = [
    {
      title: "Public",
      items: [
        {
          title: "Dashboard",
          url: "/",
          icon: Home,
          isActive: pathname === "/",
        },
        {
          title: "Analytics",
          url: "/analytics",
          icon: BarChart2, 
          isActive: pathname === "/analytics",
        },
        {
          title: "Marketplace", 
          url: "/marketplace",
          icon: ShoppingCart,
          isActive: pathname === "/marketplace",
        },
        {
          title: "AI Search",
          url: "/ai-search",
          icon: Brain,
          isActive: pathname === "/ai-search",
        },
      ]
    }
  ]

  // Settings and help items
  const settingsItems = [
    {
      name: "Settings",
      url: "/settings",
      icon: Settings,
    },
    {
      name: "Help",
      url: "/help", 
      icon: HelpCircle,
    },
  ]

  const currentNavMain = isPublicViewActive ? publicNavMain : navMain

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <PropertySwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={currentNavMain} />
        <NavProjects projects={settingsItems} />
        

      </SidebarContent>
      
      {/* Savings Banner - positioned above footer */}
      <div className="px-2 pb-2 group-data-[collapsible=icon]:hidden">
        <Card className="bg-green-700 border-0">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-white/20 backdrop-blur flex-shrink-0">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/90">
                  Lifetime Savings
                </p>
                <p className="text-sm font-bold text-white truncate">
                  {new Intl.NumberFormat("en-US", { 
                    style: "currency", 
                    currency: "USD" 
                  }).format(totalSavings)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <SidebarFooter>
        <NavUser 
          user={userData} 
          onLogout={handleLogout}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
} 