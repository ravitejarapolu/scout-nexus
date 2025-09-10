"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

// Monthly Purchase Trends Data
const trendsData = [
  { month: "Jan", orders: 95000, savings: 12000 },
  { month: "Feb", orders: 85000, savings: 15000 },
  { month: "Mar", orders: 78000, savings: 18000 },
  { month: "Apr", orders: 105000, savings: 22000 },
  { month: "May", orders: 92000, savings: 16000 },
  { month: "Jun", orders: 127540, savings: 18940 },
]

const chartConfig = {
  orders: {
    label: "Purchase Orders",
    color: "hsl(221.2 83.2% 53.3%)",
  },
  savings: {
    label: "Savings",
    color: "hsl(141.1 71.4% 48.2%)",
  },
} satisfies ChartConfig

export function MonthlySpendTrend() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Purchase Trends</CardTitle>
        <CardDescription>January - June 2024</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart accessibilityLayer data={trendsData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => `$${Number(value) / 1000}k`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar dataKey="orders" fill="var(--color-orders)" radius={4} />
            <Bar dataKey="savings" fill="var(--color-savings)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}