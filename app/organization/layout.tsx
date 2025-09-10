"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Building2, FileText, Key, Users } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function OrganizationLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  
  const getActiveTab = () => {
    if (pathname.includes('/properties')) return 'properties'
    if (pathname.includes('/glcodes')) return 'glcodes'
    if (pathname.includes('/credentials')) return 'credentials'
    if (pathname.includes('/user-properties')) return 'user-properties'
    return 'properties'
  }

  return (
    <div className="space-y-4 md:space-y-6 h-full">
      <div className="flex flex-col space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Organization Settings</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Manage your organization's properties, GL codes, and RealPage credentials.
        </p>
      </div>

      <Card className="w-full">
        <CardContent className="p-0">
          <Tabs value={getActiveTab()} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-auto">
              <TabsTrigger value="properties" asChild className="text-xs md:text-sm">
                <Link href="/organization/properties" className="flex items-center gap-1 md:gap-2 p-2 md:p-3">
                  <Building2 className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Properties</span>
                  <span className="sm:hidden">Props</span>
                </Link>
              </TabsTrigger>
              <TabsTrigger value="glcodes" asChild className="text-xs md:text-sm">
                <Link href="/organization/glcodes" className="flex items-center gap-1 md:gap-2 p-2 md:p-3">
                  <FileText className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">GL Codes</span>
                  <span className="sm:hidden">GL</span>
                </Link>
              </TabsTrigger>
              <TabsTrigger value="credentials" asChild className="text-xs md:text-sm">
                <Link href="/organization/credentials" className="flex items-center gap-1 md:gap-2 p-2 md:p-3">
                  <Key className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">RealPage Credentials</span>
                  <span className="sm:hidden">Creds</span>
                </Link>
              </TabsTrigger>
              <TabsTrigger value="user-properties" asChild className="text-xs md:text-sm">
                <Link href="/organization/user-properties" className="flex items-center gap-1 md:gap-2 p-2 md:p-3">
                  <Users className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">User Properties</span>
                  <span className="sm:hidden">Users</span>
                </Link>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  )
} 