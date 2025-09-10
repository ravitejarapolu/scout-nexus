"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useTheme } from "next-themes"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

const documentData = [
  { segment: "Draft", count: 19 },
  { segment: "Approved", count: 12 },
  { segment: "Pending", count: 4 },
  { segment: "Rejected", count: 1 },
  { segment: "Pending Review(ROG)", count: 3 },
  { segment: "Clarification", count: 2 },
  { segment: "Reviewed", count: 3 },
  { segment: "Completed", count: 14 },
]

const poApprovalRate = [
  { month: "Jan", rate: 20 },
  { month: "Feb", rate: 40 },
  { month: "Mar", rate: 60 },
  { month: "Apr", rate: 80 },
  { month: "May", rate: 100 },
  { month: "Jun", rate: 100 },
]

const channelPerformanceData = [
  { month: "Jan", invoiceValue: 1200, poValue: 1100 },
  { month: "Feb", invoiceValue: 2500, poValue: 2200 },
  { month: "Mar", invoiceValue: 1800, poValue: 1600 },
  { month: "Apr", invoiceValue: 1500, poValue: 1500 },
  { month: "May", invoiceValue: 900, poValue: 700 },
  { month: "Jun", invoiceValue: 10000, poValue: 10000 },
]

export function AnalyticsTab() {
  const { theme } = useTheme()
  const [timeFrame, setTimeFrame] = useState("last_30_days")

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h3 className="text-xl sm:text-2xl font-semibold">Detailed Analytics</h3>
        <Select value={timeFrame} onValueChange={setTimeFrame}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Select time frame" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="last_7_days">Last 7 Days</SelectItem>
            <SelectItem value="last_30_days">Last 30 Days</SelectItem>
            <SelectItem value="last_90_days">Last 90 Days</SelectItem>
            <SelectItem value="last_12_months">Last 12 Months</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Document Segmentation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={documentData}>
                <XAxis dataKey="segment" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill={theme === "dark" ? "#adfa1d" : "#0ea5e9"} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">PO Approval Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={poApprovalRate}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke={theme === "dark" ? "#adfa1d" : "#0ea5e9"} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">PO vs Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={channelPerformanceData}>
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Bar yAxisId="left" dataKey="invoiceValue" fill={theme === "dark" ? "#adfa1d" : "#0ea5e9"} />
                <Bar yAxisId="right" dataKey="poValue" fill={theme === "dark" ? "#1e40af" : "#"} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold">Key Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Purchase Order Value</p>
              <p className="text-xl sm:text-2xl">$100,678.98</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Invoice Value</p>
              <p className="text-xl sm:text-2xl">$100,678.98</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Items</p>
              <p className="text-xl sm:text-2xl">12,765</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Average Purchase Order Value</p>
              <p className="text-xl sm:text-2xl">$1,265.98</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
