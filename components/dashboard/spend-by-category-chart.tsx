"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "A bar chart with a custom label"

const chartData = [
  { category: "appliances", label: "Appliances", spend: 45231.89 },
  { category: "hvac", label: "HVAC Equipment", spend: 38750.25 },
  { category: "plumbing", label: "Plumbing Supplies", spend: 28940.50 },
  { category: "electrical", label: "Electrical", spend: 22180.75 },
  { category: "tools", label: "Tools & Hardware", spend: 18650.00 },
  { category: "paint", label: "Paint & Supplies", spend: 15420.30 },
  { category: "flooring", label: "Flooring", spend: 12890.45 },
  { category: "lighting", label: "Lighting", spend: 9750.80 },
  { category: "safety", label: "Safety Equipment", spend: 7340.25 },
  { category: "cleaning", label: "Cleaning Supplies", spend: 5890.15 },
]

const chartConfig = {
  spend: {
    label: "Spend",
    color: "hsl(221.2 83.2% 53.3%)",
  },
  label: {
    color: "hsl(var(--background))",
  },
} satisfies ChartConfig

// Professional formatter function
const formatAmount = (amount: number) => {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export function SpendByCategoryChart() {
  const processedChartData = React.useMemo(() => {
    return chartData.map((item) => ({
      ...item,
      formattedSpend: formatAmount(item.spend),
    }))
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spend by Category</CardTitle>
        <CardDescription>Current Month Breakdown</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart
            accessibilityLayer
            data={processedChartData}
            layout="vertical"
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="label"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="spend" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="spend"
              layout="vertical"
              fill="var(--color-spend)"
              radius={4}
            >
 
              <LabelList
                dataKey="formattedSpend"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
} 