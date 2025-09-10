import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import getLogo from "@/utils/get-vendor-logo"

const recentTransactions = [
  {
    id: "1",
    name: "Chadwell Supply",
    email: "CreditEDITeam@chadwellsupply.com",
    amount: "+$6350.00",
    status: "success",
    date: "2023-07-20",
  },
  {
    id: "3",
    name: "Sherwin-Williams",
    email: "sherwin@sherwin.com",
    amount: "+$1,500.00",
    status: "success",
    date: "2023-07-18",
  },
  {
    id: "4",
    name: "PPG",
    email: "ppg@ppg.com",
    amount: "+$500.75",
    status: "success",
    date: "2023-07-17",
  }
]

export function SavingsBreakdown() {
  return (
    <div className="space-y-4">
      {recentTransactions.map((transaction) => (
        <Card key={transaction.id} className="p-4">
          <CardContent className="flex items-center p-0">
            <Avatar className="h-10 w-10">
              <AvatarImage src={getLogo(transaction.name)} alt={transaction.name} />
              <AvatarFallback>{transaction.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="ml-4 flex-1 space-y-1">
              <p className="text-sm font-medium leading-none">{transaction.name}</p>
              <p className="text-xs text-muted-foreground">{transaction.email}</p>
            </div>
            <div className="ml-auto text-right">
              <p
                className={`text-sm font-medium ${transaction.amount.startsWith("+") ? "text-green-500" : "text-red-500"}`}
              >
                {transaction.amount}
              </p>
              <p className="text-xs text-muted-foreground">{transaction.date}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
