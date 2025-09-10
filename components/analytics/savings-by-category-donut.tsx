"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart } from "recharts"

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

export const description = "Savings Breakdown"

const chartData = [
  { category: "Building", savings: 2500.94, fill: "rgb(20 83 45)" },          // green-900
  { category: "Plumbing", savings: 1800.50, fill: "rgb(22 101 52)" },         // green-800
  { category: "Electrical", savings: 1500.75, fill: "rgb(21 128 61)" },                // green-700
  { category: "HVAC Equipment", savings: 1200.25, fill: "rgb(22 163 74)" },            // green-600
  { category: "Paint & Supplies", savings: 1000.54, fill: "rgb(34 197 94)" },          // green-500
  { category: "Flooring", savings: 900.00, fill: "rgb(74 222 128)" },                  // green-400
  { category: "Lighting", savings: 700.00, fill: "rgb(134 239 172)" },                 // green-300
  { category: "Tools", savings: 500.00, fill: "rgb(187 247 208 / 0.9)" },             // green-200
  { category: "Hardware", savings: 400.00, fill: "rgb(220 252 231 / 0.8)" },          // green-100
  { category: "Other", savings: 176.00, fill: "rgb(20 83 45 / 0.4)" }                 // green-900 with opacity
]

const chartConfig = {
  savings: {
    label: "Savings",
  }
} satisfies ChartConfig

// Add a formatter function for consistent formatting
const formatAmount = (amount: number) => {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount)
}

export function SavingsByCategory() {
  const totalSavings = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.savings, 0)
  }, [])

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Total Savings by Category</CardTitle>
        <CardDescription>January - June 2024</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="[&_.recharts-pie-label-text]:fill-foreground [&_.recharts-pie-label-line]:stroke-foreground mx-auto aspect-square max-h-[350px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={({ active, payload }) => {
                if (active && payload && payload[0]) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            {data.category}
                          </span>
                          <span className="font-bold text-green-600">
                            {formatAmount(data.savings)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }
                return null
              }}
            />
            <Pie
              data={chartData}
              dataKey="savings"
              nameKey="category"
              innerRadius={60}
              outerRadius={100}
              strokeWidth={2}
              stroke="hsl(var(--background))"
              label={({
                cx,
                cy,
                midAngle,
                innerRadius,
                outerRadius,
                value,
                index
              }) => {
                const RADIAN = Math.PI / 180;
                const radius = 25 + innerRadius + (outerRadius - innerRadius);
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                return (
                  <text
                    x={x}
                    y={y}
                    className="fill-muted-foreground text-xs"
                    textAnchor={x > cx ? 'start' : 'end'}
                    dominantBaseline="middle"
                  >
                    {`${chartData[index].category} (${formatAmount(value)})`}
                  </text>
                );
              }}
              labelLine={{
                stroke: "hsl(var(--muted-foreground))",
                strokeWidth: 1
              }}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {formatAmount(totalSavings)}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground text-sm"
                        >
                          Total Savings
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Savings increased by 5.2% this month <TrendingUp className="h-4 w-4 text-green-500" />
        </div>
        <div className="text-muted-foreground leading-none">
          Total savings across all categories
        </div>
      </CardFooter>
    </Card>
  )
}

// Add CSS variables at the root level
const style = document.createElement('style')
style.textContent = `
  :root {
    --green-900: 20 83 45;     /* Tailwind green-900 */
    --green-800: 22 101 52;    /* Tailwind green-800 */
    --green-700: 21 128 61;    /* Tailwind green-700 */
    --green-600: 22 163 74;    /* Tailwind green-600 */
    --green-500: 34 197 94;    /* Tailwind green-500 */
    --green-400: 74 222 128;   /* Tailwind green-400 */
    --green-300: 134 239 172;  /* Tailwind green-300 */
    --green-200: 187 247 208;  /* Tailwind green-200 */
    --green-100: 220 252 231;  /* Tailwind green-100 */
  }
`
document.head.appendChild(style)
