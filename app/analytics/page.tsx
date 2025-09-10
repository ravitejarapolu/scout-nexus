"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DateRangePicker } from "@/components/date-range-picker"
import { OverviewTab } from "@/components/analytics/overview-tab"
import { AnalyticsTab } from "@/components/analytics/analytics-tab"
import { ReportsTab } from "@/components/analytics/reports-tab"
import { NotificationsTab } from "@/components/analytics/notifications-tab"
import { Button } from "@/components/ui/button"
import { Download, DollarSign, BarChart3, FileText } from "lucide-react"
import { useSearchParams, useRouter } from "next/navigation"
import { useCallback } from "react"

import { useAuth } from "@/hooks/use-auth"

export default function AnalyticsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tabParam = searchParams.get("tab")
  const tabValue = tabParam || "overview"
  const { isPublicViewActive } = useAuth()
  const handleTabChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(Array.from(searchParams.entries()))
      params.set("tab", value)
      router.replace(`?${params.toString()}`)
    },
    [router, searchParams]
  )

  const handleExportData = () => {
    // Implement export functionality here
    console.log("Exporting data...")
  }

  if (isPublicViewActive) {
    return (
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8 pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Analytics</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <DateRangePicker />
              <Button onClick={handleExportData} className="flex items-center justify-center gap-2 bg-primary text-white">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export Data</span>
                <span className="sm:hidden">Export</span>
              </Button>
            </div>
          </div>
          <Tabs value={tabValue} onValueChange={handleTabChange} className="space-y-4">
            <TabsList className="grid w-full grid-cols-1">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                <span className="hidden sm:inline">Savings</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4">
              <OverviewTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8 pt-4 sm:pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Analytics</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <DateRangePicker />
            <Button onClick={handleExportData} className="flex items-center justify-center gap-2 bg-primary text-white">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export Data</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>
        <Tabs value={tabValue} onValueChange={handleTabChange} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Savings</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Budget</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Documents</span>
            </TabsTrigger>
            {/* <TabsTrigger value="notifications">Notifications</TabsTrigger> */}
          </TabsList>
          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="analytics" className="space-y-4 sm:space-y-6">
            <AnalyticsTab />
          </TabsContent>
          <TabsContent value="reports" className="space-y-4 sm:space-y-6">
            <ReportsTab />
          </TabsContent>
          {/* <TabsContent value="notifications" className="space-y-4 sm:space-y-6">
            <NotificationsTab />
          </TabsContent> */}
        </Tabs>
      </div>
    </div>
  )
}
