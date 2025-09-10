import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, Users, CreditCard, TrendingUp } from "lucide-react"
import { LucideIcon } from "lucide-react"
import { useRouter } from "next/navigation"

export interface InsightCard {
  title: string
  icon: LucideIcon
  amount: string
  description: string
  timePeriodText: string
  trend: "up" | "down"
  iconColor?: string
  link?: string
}

interface OverviewCardsProps {
  insights: InsightCard[]
  className?: string
}

export function OverviewCards({ insights, className }: OverviewCardsProps) {
  const router = useRouter()
  return (
    <div className={className}>
      {insights.map((card) => (
        <Card
          key={card.title}
          className={
            card.link
              ? "cursor-pointer hover-card"
              : "theme-transition"
          }
          onClick={card.link ? () => router.push(card.link!) : undefined}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.iconColor || "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.amount}</div>
            <p className="text-xs text-muted-foreground">{card.timePeriodText}</p>
            <div
              className={`mt-2 flex items-center text-xs ${card.trend === "up" ? "text-green-500" : "text-red-500"}`}
            >
              {card.trend === "up" ? (
                <TrendingUp className="mr-1 h-3 w-3" />
              ) : (
                <TrendingUp className="mr-1 h-3 w-3 transform rotate-180" />
              )}
              {card.description}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Example usage with sample data
const sampleInsights: InsightCard[] = [
  {
    title: "Total Revenue",
    icon: DollarSign,
    amount: "$45,231.89",
    description: "+20.1%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "New Customers",
    icon: Users,
    amount: "2,350",
    description: "+180.1%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "Active Accounts",
    icon: CreditCard,
    amount: "12,234",
    description: "+19%",
    timePeriodText: "This month",
    trend: "up",
  },
  {
    title: "Growth Rate",
    icon: TrendingUp,
    amount: "18.6%",
    description: "+5.4%",
    timePeriodText: "This month",
    trend: "up",
  },
]

// Example component usage:
// <OverviewCards insights={sampleInsights} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" />
