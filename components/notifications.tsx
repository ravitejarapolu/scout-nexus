"use client"

import { useState } from "react"
import { Bell, X, Info, AlertTriangle, CreditCard, TrendingUp, Gift, CheckCircle, FileText, Clock, XCircle, Send, Download, Upload, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

const recentActivity = [

  // {
  //   id: "Invoice Received from Chadwell Supply",
  //   action: "",
  //   description: "Invoice has discrepancies for PO-01-2025-000039",
  //   time: "now",
  //   icon: XCircle,
  //   iconColor: "text-red-600",
  // },
  // {
  //   id: "Invoice Review Complete",
  //   action: "",
  //   description: "Invoice review complete for PO-01-2025-000038",
  //   time: "now",
  //   icon: CheckCircle,
  //   iconColor: "text-green-600",
  // },
  // {
  //   id: "Invoice received from Chadwell Supply",
  //   action: "PO-01-2025-000038",
  //   description: "",
  //   time: "now",
  //   icon: FileText,
  //   iconColor: "text-blue-600",
  // },
  // {
  //   id: "PO Sent to Chadwell Supply",
  //   action: "",
  //   description: "PO-01-2025-000038 sent to Chadwell Supply",
  //   time: "1 day ago",
  //   icon: Send,
  //   iconColor: "text-green-600",
  // },
  {
    id: "New Invoice Received",
    action: "from Chadwell Supply",
    description: "PO-01-2025-000043 has no discrepancies",
    time: "now",
    icon: FileText,
    iconColor: "text-blue-600",
  },
  {
    id: "Clarification Reuqested from Chadwell Supply",
    action: "",
    description:"Items with discrepancies in PO-01-2025-000043",
    time: "1 day ago",
    icon: Send,
    iconColor: "text-red-600",
  },
  {
    id: "Invoice received from Chadwell Supply",
    action: "",
    description: "Discrepancies found in PO-01-2025-000043",
    time: "2 days ago",
    icon: XCircle,
    iconColor: "text-red-600",
  },
  {
    id: "PO-01-2025-000043 was Approved",
    action: "",
    description: "",
    time: "1 day ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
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
    id: "Invoice received from Menards",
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

export function Notifications() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
      </Button>
      {isOpen && (
        <Card className="absolute right-0 mt-2 w-96 z-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} aria-label="Close notifications">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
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
      )}
    </div>
  )
}
