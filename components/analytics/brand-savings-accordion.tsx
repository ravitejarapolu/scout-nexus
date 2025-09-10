"use client"

import { useState } from "react"
import { Line, LineChart, ResponsiveContainer, Tooltip } from "recharts"
import { ChevronRight, TrendingUp, TrendingDown } from "lucide-react"
import { useTheme } from "next-themes"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

// Data structure for brand savings
export type BrandSavings = {
  brand: string
  totalSavings: number
  products: {
    name: string
    savings: number
    monthlyTrend: number[] // Monthly savings trend
  }[]
}

// Sample data - replace with real data
const mockBrandSavings: BrandSavings[] = [
  {
    brand: "Samsung",
    totalSavings: 127500, // $1,275.00 in cents
    products: [
      { 
        name: "French Door Refrigerators", 
        savings: 32500, // $325.00 in cents
        monthlyTrend: [5000, 7000, 10000, 8000, 12000, 15000] 
      },
      { 
        name: "Front Load Washers", 
        savings: 28000, // $280.00 in cents
        monthlyTrend: [4000, 6000, 9000, 6000, 8000, 10000] 
      },
      { 
        name: "Electric Dryers", 
        savings: 22000, // $220.00 in cents
        monthlyTrend: [3500, 4500, 6000, 5000, 7000, 8500] 
      },
      { 
        name: "65\" QLED TVs", 
        savings: 18500, // $185.00 in cents
        monthlyTrend: [3000, 4000, 5500, 4500, 6000, 7500] 
      },
      { 
        name: "Built-in Dishwashers", 
        savings: 15000, // $150.00 in cents
        monthlyTrend: [2500, 3500, 4000, 3000, 4500, 5500] 
      },
      { 
        name: "Gas Ranges", 
        savings: 11500, // $115.00 in cents
        monthlyTrend: [2000, 2500, 3000, 2800, 3200, 3700] 
      }
    ]
  },
  {
    brand: "LG",
    totalSavings: 115000, // $1,150.00 in cents
    products: [
      { 
        name: "InstaView Refrigerators", 
        savings: 29000, // $290.00 in cents
        monthlyTrend: [4500, 6000, 8000, 7000, 9500, 11000] 
      },
      { 
        name: "TurboWash Washers", 
        savings: 25500, // $255.00 in cents
        monthlyTrend: [4000, 5500, 7000, 6000, 8000, 9500] 
      },
      { 
        name: "TurboSteam Dryers", 
        savings: 21000, // $210.00 in cents
        monthlyTrend: [3500, 4000, 5500, 5000, 6500, 7500] 
      },
      { 
        name: "75\" OLED TVs", 
        savings: 18000, // $180.00 in cents
        monthlyTrend: [3000, 4500, 5000, 4000, 5500, 6500] 
      },
      { 
        name: "QuadWash Dishwashers", 
        savings: 13500, // $135.00 in cents
        monthlyTrend: [2200, 3000, 3800, 3200, 4000, 4800] 
      },
      { 
        name: "ProBake Ranges", 
        savings: 8000, // $80.00 in cents
        monthlyTrend: [1200, 1800, 2200, 1900, 2400, 2900] 
      }
    ]
  },
  {
    brand: "Whirlpool",
    totalSavings: 98000, // $980.00 in cents
    products: [
      { 
        name: "Side-by-Side Refrigerators", 
        savings: 26500, // $265.00 in cents
        monthlyTrend: [4000, 5500, 7000, 6000, 8000, 9500] 
      },
      { 
        name: "Cabrio Washers", 
        savings: 23000, // $230.00 in cents
        monthlyTrend: [3500, 4800, 6200, 5500, 7000, 8200] 
      },
      { 
        name: "Cabrio Dryers", 
        savings: 18500, // $185.00 in cents
        monthlyTrend: [3000, 4000, 5000, 4500, 5500, 6500] 
      },
      { 
        name: "Gold Series Dishwashers", 
        savings: 15000, // $150.00 in cents
        monthlyTrend: [2400, 3200, 4000, 3500, 4200, 5000] 
      },
      { 
        name: "Smart Ranges", 
        savings: 12000, // $120.00 in cents
        monthlyTrend: [1800, 2500, 3200, 2800, 3500, 4200] 
      },
      { 
        name: "Over-the-Range Microwaves", 
        savings: 3000, // $30.00 in cents
        monthlyTrend: [500, 700, 800, 700, 900, 1100] 
      }
    ]
  },
  {
    brand: "GE",
    totalSavings: 89500, // $895.00 in cents
    products: [
      { 
        name: "Profile Refrigerators", 
        savings: 24000, // $240.00 in cents
        monthlyTrend: [3800, 5000, 6500, 5800, 7200, 8500] 
      },
      { 
        name: "Profile Dishwashers", 
        savings: 19000, // $190.00 in cents
        monthlyTrend: [3000, 4000, 5200, 4500, 5800, 6700] 
      },
      { 
        name: "Profile Gas Ranges", 
        savings: 16500, // $165.00 in cents
        monthlyTrend: [2500, 3500, 4300, 3800, 4800, 5800] 
      },
      { 
        name: "Top Load Washers", 
        savings: 15000, // $150.00 in cents
        monthlyTrend: [2300, 3100, 4000, 3500, 4300, 5200] 
      },
      { 
        name: "Electric Dryers", 
        savings: 12000, // $120.00 in cents
        monthlyTrend: [1800, 2500, 3200, 2800, 3500, 4200] 
      },
      { 
        name: "Countertop Microwaves", 
        savings: 3000, // $30.00 in cents
        monthlyTrend: [450, 650, 850, 700, 950, 1150] 
      }
    ]
  },
  {
    brand: "KitchenAid",
    totalSavings: 78000, // $780.00 in cents
    products: [
      { 
        name: "Stand Mixers", 
        savings: 22000, // $220.00 in cents
        monthlyTrend: [3500, 4500, 5800, 5200, 6500, 7700] 
      },
      { 
        name: "Built-in Refrigerators", 
        savings: 20000, // $200.00 in cents
        monthlyTrend: [3000, 4200, 5400, 4800, 6000, 7200] 
      },
      { 
        name: "Dual Fuel Ranges", 
        savings: 15000, // $150.00 in cents
        monthlyTrend: [2300, 3100, 4000, 3500, 4300, 5200] 
      },
      { 
        name: "PrintShield Dishwashers", 
        savings: 12000, // $120.00 in cents
        monthlyTrend: [1800, 2500, 3200, 2800, 3500, 4200] 
      },
      { 
        name: "Convection Microwaves", 
        savings: 9000, // $90.00 in cents
        monthlyTrend: [1400, 1900, 2400, 2100, 2600, 3100] 
      }
    ]
  },
  {
    brand: "Bosch",
    totalSavings: 72500, // $725.00 in cents
    products: [
      { 
        name: "800 Series Dishwashers", 
        savings: 22000, // $220.00 in cents
        monthlyTrend: [3500, 4500, 5800, 5200, 6500, 7700] 
      },
      { 
        name: "Counter-Depth Refrigerators", 
        savings: 18500, // $185.00 in cents
        monthlyTrend: [2800, 3800, 4900, 4300, 5400, 6400] 
      },
      { 
        name: "Compact Washers", 
        savings: 14000, // $140.00 in cents
        monthlyTrend: [2100, 2900, 3700, 3200, 4000, 4800] 
      },
      { 
        name: "Heat Pump Dryers", 
        savings: 12000, // $120.00 in cents
        monthlyTrend: [1800, 2500, 3200, 2800, 3500, 4200] 
      },
      { 
        name: "Benchmark Gas Ranges", 
        savings: 6000, // $60.00 in cents
        monthlyTrend: [900, 1300, 1600, 1400, 1700, 2100] 
      }
    ]
  },
  {
    brand: "Frigidaire",
    totalSavings: 64000, // $640.00 in cents
    products: [
      { 
        name: "Gallery Refrigerators", 
        savings: 18000, // $180.00 in cents
        monthlyTrend: [2800, 3800, 4900, 4300, 5400, 6400] 
      },
      { 
        name: "Gallery Electric Ranges", 
        savings: 14500, // $145.00 in cents
        monthlyTrend: [2200, 3000, 3900, 3400, 4200, 5000] 
      },
      { 
        name: "Gallery Dishwashers", 
        savings: 12500, // $125.00 in cents
        monthlyTrend: [1900, 2600, 3300, 2900, 3600, 4300] 
      },
      { 
        name: "Top Load Washers", 
        savings: 11000, // $110.00 in cents
        monthlyTrend: [1700, 2300, 2900, 2500, 3100, 3700] 
      },
      { 
        name: "Electric Dryers", 
        savings: 8000, // $80.00 in cents
        monthlyTrend: [1200, 1700, 2100, 1900, 2300, 2800] 
      }
    ]
  },
  {
    brand: "Maytag",
    totalSavings: 58500, // $585.00 in cents
    products: [
      { 
        name: "Commercial Technology Washers", 
        savings: 16000, // $160.00 in cents
        monthlyTrend: [2400, 3300, 4200, 3700, 4600, 5500] 
      },
      { 
        name: "Commercial Technology Dryers", 
        savings: 14000, // $140.00 in cents
        monthlyTrend: [2100, 2900, 3700, 3200, 4000, 4800] 
      },
      { 
        name: "Wide-by-Side Refrigerators", 
        savings: 13000, // $130.00 in cents
        monthlyTrend: [2000, 2700, 3400, 3000, 3700, 4400] 
      },
      { 
        name: "Powerful Dishwashers", 
        savings: 10000, // $100.00 in cents
        monthlyTrend: [1500, 2100, 2700, 2300, 2900, 3500] 
      },
      { 
        name: "Gas Ranges", 
        savings: 5500, // $55.00 in cents
        monthlyTrend: [800, 1200, 1500, 1300, 1600, 1900] 
      }
    ]
  },
  {
    brand: "Electrolux",
    totalSavings: 51000, // $510.00 in cents
    products: [
      { 
        name: "Counter-Depth Refrigerators", 
        savings: 15000, // $150.00 in cents
        monthlyTrend: [2300, 3100, 4000, 3500, 4300, 5200] 
      },
      { 
        name: "Front Load Washers", 
        savings: 13500, // $135.00 in cents
        monthlyTrend: [2000, 2800, 3600, 3100, 3900, 4700] 
      },
      { 
        name: "Perfect Steam Dryers", 
        savings: 11000, // $110.00 in cents
        monthlyTrend: [1700, 2300, 2900, 2500, 3100, 3700] 
      },
      { 
        name: "Built-in Dishwashers", 
        savings: 8000, // $80.00 in cents
        monthlyTrend: [1200, 1700, 2100, 1900, 2300, 2800] 
      },
      { 
        name: "Induction Ranges", 
        savings: 3500, // $35.00 in cents
        monthlyTrend: [500, 750, 950, 850, 1050, 1250] 
      }
    ]
  }
]

// Currency formatter function
const formatCurrency = (amountInCents: number) => {
  return new Intl.NumberFormat("en-US", { 
    style: "currency", 
    currency: "USD" 
  }).format(amountInCents / 100)
}

// Sparkline component
interface SparklineProps {
  data: number[]
  color?: string
  height?: number
}

function Sparkline({ data, color, height = 40 }: SparklineProps) {
  const { theme } = useTheme()
  const defaultColor = theme === "dark" ? "#adfa1d" : "#0ea5e9"
  
  // Format data for recharts
  const chartData = data.map((value, index) => ({
    index,
    value: value / 100, // Convert cents to dollars for display
  }))

  // Calculate trend
  const trend = data[data.length - 1] - data[0]
  const isPositive = trend > 0

  return (
    <div className="flex items-center gap-2">
      <ResponsiveContainer width={100} height={height}>
        <LineChart data={chartData}>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload?.[0] && typeof payload[0].value === 'number') {
                return (
                  <Card className="border-none shadow-lg">
                    <CardContent className="p-2">
                      <p className="text-xs font-medium">
                        {formatCurrency(payload[0].value * 100)}
                      </p>
                    </CardContent>
                  </Card>
                )
              }
              return null
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color || defaultColor}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex items-center">
        {isPositive ? (
          <TrendingUp className="h-3 w-3 text-green-500" />
        ) : (
          <TrendingDown className="h-3 w-3 text-red-500" />
        )}
      </div>
    </div>
  )
}

interface BrandSavingsAccordionProps {
  data?: BrandSavings[]
}

export function BrandSavingsAccordion({ data = mockBrandSavings }: BrandSavingsAccordionProps) {
  // Sort brands by total savings (descending)
  const sortedData = [...data].sort((a, b) => b.totalSavings - a.totalSavings)

  return (
    <div className="space-y-4">
      <Accordion type="multiple" className="space-y-2">
        {sortedData.map((brand, index) => (
          <AccordionItem key={brand.brand} value={`brand-${index}`} className="border rounded-lg px-3">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center justify-between w-full pr-4">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-sm">{brand.brand}</span>
                  <Badge variant="success" className="text-xs">
                    {formatCurrency(brand.totalSavings)}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {brand.products.length} product{brand.products.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3 pt-2">
                {brand.products
                  .sort((a, b) => b.savings - a.savings) // Sort products by savings
                  .map((product) => (
                    <div 
                      key={product.name} 
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-md"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-lg font-semibold text-green-600">
                          {formatCurrency(product.savings)}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <Sparkline data={product.monthlyTrend} />
                      </div>
                    </div>
                  ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
} 