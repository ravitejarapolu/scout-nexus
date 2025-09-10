"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { OverviewCards, InsightCard } from "@/components/analytics/overview-cards"
import { RevenueChart } from "@/components/analytics/revenue-chart"
import { SavingsBreakdown } from "@/components/analytics/savings-breakdown-by-vendor"
import { SavingsByCategory } from "@/components/analytics/savings-by-category-donut"
import { BrandSavingsAccordion } from "@/components/analytics/brand-savings-accordion"
import { UserActivity } from "@/components/analytics/user-activity"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DollarSign, Users, CreditCard, TrendingUp } from "lucide-react"

const insights: InsightCard[] = [
  {
    title: "Total Savings",
    icon: DollarSign,
    amount: "$10,678.98",
    description: "+180.1%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "Total Spent",
    icon: Users,
    amount: "$100,678.98",
    description: "+20.1%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "Total Items",
    icon: CreditCard,
    amount: "12,765",
    description: "+10.1%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "Retailers",
    icon: TrendingUp,
    amount: "3",
    description: "3 Retailers",
    timePeriodText: "This month",
    trend: "up",
  },
]

export function OverviewTab() {
  const [comparisonPeriod, setComparisonPeriod] = useState("previous_month")

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
        <h3 className="text-xl sm:text-2xl font-semibold">Savings Dashboard</h3>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-sm font-medium">Compare to:</span>
          <Select value={comparisonPeriod} onValueChange={setComparisonPeriod}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="previous_month">Previous Month</SelectItem>
              <SelectItem value="previous_quarter">Previous Quarter</SelectItem>
              <SelectItem value="previous_year">Previous Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <OverviewCards insights={insights} className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" />
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-7 mt-4">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Savings</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <RevenueChart />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Savings Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <SavingsBreakdown />
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-7 mt-4">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Savings by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <SavingsByCategory />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Savings by Brand</CardTitle>
          </CardHeader>
          <CardContent>
            <BrandSavingsAccordion />
          </CardContent>
        </Card>
      </div>
      {/* <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <UserActivity />
          </CardContent>
        </Card>
      </div> */}
    </>
  )
}
