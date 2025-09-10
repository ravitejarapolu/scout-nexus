"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { OverviewCards } from "@/components/analytics/overview-cards"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { SpendByCategoryChart } from "@/components/dashboard/spend-by-category-chart"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  XCircle,
  Send,
  Download,
  Upload,
  Edit,
  Trash2,
  CalendarClock,
  GalleryHorizontalEnd,
  FilePlus,
  BookCheck,
  Link2
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEffect, useState, Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { DashboardActivePO } from "@/components/dashboard/dashboard-active-po"
import { MonthlySpendTrend } from "@/components/dashboard/monthly-spend-trend"

// Icon dictionary for converting string names to actual icons
const iconMap = {
  Send,
  Eye,
  AlertCircle,
  CalendarClock,
  FileText,
  GalleryHorizontalEnd,
  BookCheck,
  FilePlus,
  Link2
}

// Type definitions
interface EnterpriseKPI {
  title: string
  icon: string
  amount: string
  description: string
  timePeriodText: string
  trend: "up" | "down" | "neutral"
  iconColor: string
  link: string
}

interface EnterpriseKPIData {
  thisMonth: EnterpriseKPI[]
  thisQuarter: EnterpriseKPI[]
  thisYear: EnterpriseKPI[]
  lifetime: EnterpriseKPI[]
}

interface WorkflowDataItem {
  label: string
  count: number
  color: string
  icon: string
}

interface WorkflowData {
  title: string
  icon: string
  link: string
  items: WorkflowDataItem[]
}

interface DashboardData {
  enterpriseKpiData: EnterpriseKPIData
  workflowData: WorkflowData[]
}

// Recent Activity Data
const recentActivity = [
  {
    id: "PO-01-2025-000038 sent to Chadwell Supply",
    action: "",
    description: "PO sent to Chadwell Supply",
    time: "now",
    icon: Send,
    iconColor: "text-green-600",
  },
  {
    id: "PO-01-2025-000038",
    action: "approved",
    description: "HVAC maintenance supplies - $2,340",
    time: "2 min ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
  {
    id: "Invoice received from Chadwell Supply",
    action: "received",
    description: "Plumbing fixtures - $1,890",
    time: "15 min ago",
    icon: FileText,
    iconColor: "text-blue-600",
  },
  {
    id: "PO #2024-0848",
    action: "pending approval",
    description: "Electrical supplies - $567",
    time: "1 hour ago",
    icon: Clock,
    iconColor: "text-yellow-600",
  },
  {
    id: "PO-2025-000006",
    action: "rejected",
    description: "Office furniture order - $3,450",
    time: "2 hours ago",
    icon: XCircle,
    iconColor: "text-red-600",
  },
  {
    id: "Invoice sent to Chadwell Supply",
    action: "sent",
    description: "Tools and hardware - $890",
    time: "3 hours ago",
    icon: Send,
    iconColor: "text-purple-600",
  },
  {
    id: "PO-2025-000005",
    action: "downloaded",
    description: "Purchase order PDF exported",
    time: "4 hours ago",
    icon: Download,
    iconColor: "text-indigo-600",
  },
  {
    id: "Vendor document",
    action: "uploaded",
    description: "Certificate of insurance - Lowe's",
    time: "5 hours ago",
    icon: Upload,
    iconColor: "text-teal-600",
  },
  {
    id: "PO-2025-000004",
    action: "edited",
    description: "Updated delivery address for lighting order",
    time: "6 hours ago",
    icon: Edit,
    iconColor: "text-orange-600",
  },
  {
    id: "Invoice #INV-2024-1234",
    action: "processed",
    description: "Payment processed - $4,567",
    time: "8 hours ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
  {
    id: "PO-2025-000003",
    action: "cancelled",
    description: "Duplicate order removed - $1,200",
    time: "1 day ago",
    icon: Trash2,
    iconColor: "text-red-600",
  },
  {
    id: "Invoice received from Chadwell Supply",
    action: "received",
    description: "Building materials - $5,670",
    time: "1 day ago",
    icon: FileText,
    iconColor: "text-blue-600",
  },
  {
    id: "PO-2025-000002",
    action: "approved",
    description: "Safety equipment bulk order - $2,890",
    time: "2 days ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
]

// Skeleton component for KPI cards
function KPICardSkeleton() {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
      <div className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-[120px]" />
          <Skeleton className="h-4 w-4 rounded-full" />
        </div>
        <Skeleton className="h-8 w-[140px] mt-2" />
        <Skeleton className="h-4 w-[100px] mt-2" />
        <div className="mt-2 flex items-center">
          <Skeleton className="h-3 w-3 mr-1" />
          <Skeleton className="h-3 w-[60px]" />
        </div>
      </div>
    </div>
  )
}

// Skeleton component for Bulletin Board workflow cards
function BulletinBoardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, cardIndex) => (
        <div key={cardIndex} className="bg-background rounded-xl shadow-sm p-6 border">
          <div className="flex items-center mb-4">
            <Skeleton className="h-5 w-5 mr-2 rounded" />
            <Skeleton className="h-5 w-[120px]" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: cardIndex === 2 ? 2 : cardIndex === 1 ? 3 : 4 }).map((_, itemIndex) => (
              <div key={itemIndex} className="flex items-center justify-between rounded-lg px-3 py-2 bg-muted/30">
                <div className="flex items-center">
                  <Skeleton className="h-4 w-4 mr-2 rounded" />
                  <Skeleton className="h-4 w-[80px]" />
                </div>
                <Skeleton className="h-4 w-[30px]" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function DashboardContent() {
  const { theme } = useTheme()
  const router = useRouter()
  const [timePeriod, setTimePeriod] = useState<"thisMonth" | "thisQuarter" | "thisYear" | "lifetime">("thisMonth")
  const [isLoading, setIsLoading] = useState(true)
  const [isTimePeriodLoading, setIsTimePeriodLoading] = useState(false)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setError(null)
      const response = await fetch("/api/dashboard")
      if (!response.ok) {
        throw new Error(`Failed to fetch dashboard data: ${response.statusText}`)
      }
      const data: DashboardData = await response.json()
      setDashboardData(data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError(error instanceof Error ? error.message : 'Failed to fetch dashboard data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)
  }

  const handleWorkflowClick = (route: string) => {
    router.push(route)
  }

  const handleTimePeriodChange = (value: "thisMonth" | "thisQuarter" | "thisYear" | "lifetime") => {
    setIsTimePeriodLoading(true)
    setTimePeriod(value)
    // Simulate API call delay for time period change
    setTimeout(() => {
      setIsTimePeriodLoading(false)
    }, 300)
  }

  // Convert string icons to actual components for KPI data
  const getKPIDataWithIcons = (kpiData: EnterpriseKPI[]) => {
    return kpiData.map(item => ({
      ...item,
      icon: iconMap[item.icon as keyof typeof iconMap] || AlertCircle,
      trend: item.trend === "neutral" ? "up" as const : item.trend as "up" | "down"
    }))
  }

  // Convert string icons to actual components for workflow data
  const getWorkflowDataWithIcons = (workflowData: WorkflowData[]) => {
    return workflowData.map(card => ({
      ...card,
      icon: iconMap[card.icon as keyof typeof iconMap] || FileText,
      items: card.items.map(item => ({
        ...item,
        icon: iconMap[item.icon as keyof typeof iconMap] || AlertCircle
      }))
    }))
  }

  if (error) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground">Error Loading Dashboard</h3>
            <p className="text-muted-foreground mt-2">{error}</p>
            <button 
              onClick={fetchData}
              className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">Key Performance Indicators</h2>
          <Select value={timePeriod} onValueChange={handleTimePeriodChange} disabled={isLoading}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Select time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="thisMonth">This Month</SelectItem>
              <SelectItem value="thisQuarter">This Quarter</SelectItem>
              <SelectItem value="thisYear">This Year</SelectItem>
              <SelectItem value="lifetime">Lifetime</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {isLoading || isTimePeriodLoading || !dashboardData ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <KPICardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <OverviewCards
            insights={getKPIDataWithIcons(dashboardData.enterpriseKpiData[timePeriod])}
            className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          />
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
        <h2 className="text-lg sm:text-xl font-semibold">Bulletin Board</h2>
        <DashboardActivePO />
      </div>
      
      {isLoading || !dashboardData ? (
        <BulletinBoardSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {getWorkflowDataWithIcons(dashboardData.workflowData).map(card => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="bg-background rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition border"
                onClick={() => handleWorkflowClick(card.link)}
              >
                <div className="flex items-center mb-4">
                  <Icon className="h-5 w-5 mr-2 text-foreground" />
                  <h3 className="font-semibold text-foreground text-base">{card.title}</h3>
                </div>
                <div className="space-y-2">
                  {card.items.map(({ label, count, color, icon: RowIcon }) => (
                    <div
                      key={label}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 ${color} bg-background`}
                    >
                      <div className="flex items-center">
                        <RowIcon className="h-4 w-4 mr-2" />
                        <span className="text-sm font-medium">{label}</span>
                      </div>
                      <span className="font-bold text-base">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Charts Section */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Spend by Category */}
        <SpendByCategoryChart />

        {/* Monthly Purchase Trends */}
        <MonthlySpendTrend />
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className={`p-2 rounded-full ${activity.iconColor.replace('text-', 'bg-')}/20 flex-shrink-0`}>
                    <activity.icon className={`h-5 w-5 ${activity.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-foreground">{activity.id} {activity.action}</h4>
                      <span className="text-sm text-muted-foreground">{activity.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Dashboard() {
  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Suspense fallback={
        <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
            </div>
          </div>
          
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <h2 className="text-lg sm:text-xl font-semibold">Key Performance Indicators</h2>
              <Skeleton className="h-10 w-full sm:w-[180px]" />
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <KPICardSkeleton key={index} />
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
            <h2 className="text-lg sm:text-xl font-semibold">Bulletin Board</h2>
            <Skeleton className="h-10 w-full sm:w-[120px]" />
          </div>
          
          <BulletinBoardSkeleton />
        </div>
      }>
        <DashboardContent />
      </Suspense>
    </div>
  )
}
