"use client"

import { useState } from "react"
import { Bell, X, Info, AlertTriangle, CreditCard, TrendingUp, Gift, CheckCircle, FileText, Clock, XCircle, Send, Download, Upload, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const recentActivity = [
  {
    id: "New Invoice Received",
    action: "from Chadwell Supply",
    description: "PO-01-2025-000043 has no discrepancies",
    time: "now",
    icon: FileText,
    iconColor: "text-blue-600",
  },
  {
    id: "Clarification Requested from Chadwell Supply",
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
    time: "3 days ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
  {
    id: "PO submitted for approval",
    action: "",
    description: "PO-01-2025-000043 submitted for approval",
    time: "5 days ago",
    icon: Clock,
    iconColor: "text-yellow-600",
  },
  {
    id: "New Purchase Order Created",
    action: "PO-01-2025-000043",
    description: "Total: $1,245.67 - 5 items from Ferguson",
    time: "1 week ago",
    icon: FileText,
    iconColor: "text-blue-600",
  },
  {
    id: "Savings Alert",
    action: "Monthly Report",
    description: "You saved $2,450 this month compared to last month",
    time: "1 week ago",
    icon: TrendingUp,
    iconColor: "text-green-600",
  },
  {
    id: "Bulk Order Discount",
    action: "Applied",
    description: "15% discount applied to order PO-2025-000040",
    time: "1 week ago",
    icon: Gift,
    iconColor: "text-purple-600",
  },
  {
    id: "Invoice Processing",
    action: "Completed",
    description: "Chadwell Supply invoice #INV-2025-1234 processed successfully",
    time: "2 weeks ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
  {
    id: "PO-2025-000002",
    action: "approved",
    description: "Safety equipment bulk order - $2,890",
    time: "2 weeks ago",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
]

const notificationTypes = [
  { id: "all", label: "All Notifications", count: recentActivity.length },
  { id: "unread", label: "Unread", count: 5 },
  { id: "invoices", label: "Invoices", count: 3 },
  { id: "orders", label: "Purchase Orders", count: 4 },
  { id: "savings", label: "Savings Alerts", count: 2 },
]

export default function NotificationsPage() {
  const [activeFilter, setActiveFilter] = useState("all")
  const [selectedNotifications, setSelectedNotifications] = useState<Set<number>>(new Set())

  const filteredActivities = recentActivity.filter(activity => {
    if (activeFilter === "all") return true
    if (activeFilter === "unread") return recentActivity.indexOf(activity) < 5
    if (activeFilter === "invoices") return activity.id.toLowerCase().includes("invoice")
    if (activeFilter === "orders") return activity.id.toLowerCase().includes("po")
    if (activeFilter === "savings") return activity.id.toLowerCase().includes("savings") || activity.id.toLowerCase().includes("discount")
    return true
  })

  const toggleNotificationSelection = (index: number) => {
    const newSelected = new Set(selectedNotifications)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedNotifications(newSelected)
  }

  const markAllAsRead = () => {
    // Implementation for marking all as read
    console.log("Mark all as read")
  }

  const deleteSelected = () => {
    // Implementation for deleting selected notifications
    console.log("Delete selected notifications:", selectedNotifications)
    setSelectedNotifications(new Set())
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Bell className="h-8 w-8" />
            Notifications
          </h1>
          <p className="text-muted-foreground">
            Stay updated with your purchase orders, invoices, and savings alerts.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={markAllAsRead} variant="outline" size="sm">
            Mark All Read
          </Button>
          {selectedNotifications.size > 0 && (
            <Button onClick={deleteSelected} variant="outline" size="sm">
              Delete Selected ({selectedNotifications.size})
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filter Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notificationTypes.map((type) => (
                <Button
                  key={type.id}
                  variant={activeFilter === type.id ? "default" : "ghost"}
                  className="w-full justify-between"
                  onClick={() => setActiveFilter(type.id)}
                >
                  {type.label}
                  <Badge variant="secondary" className="ml-2">
                    {type.count}
                  </Badge>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Notifications List */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {notificationTypes.find(t => t.id === activeFilter)?.label || "All Notifications"}
                </CardTitle>
                <Badge variant="outline">
                  {filteredActivities.length} notifications
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4">
                  {filteredActivities.map((activity, index) => (
                    <div key={index}>
                      <div 
                        className={`flex items-start gap-4 p-4 rounded-lg transition-colors cursor-pointer hover:bg-muted/50 ${
                          selectedNotifications.has(index) ? 'bg-muted' : 'bg-muted/20'
                        }`}
                        onClick={() => toggleNotificationSelection(index)}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedNotifications.has(index)}
                            onChange={() => toggleNotificationSelection(index)}
                            className="h-4 w-4 rounded border-gray-300"
                          />
                          <div className={`p-2 rounded-full ${activity.iconColor.replace('text-', 'bg-')}/20 flex-shrink-0`}>
                            <activity.icon className={`h-5 w-5 ${activity.iconColor}`} />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-foreground">
                              {activity.id} {activity.action}
                            </h4>
                            <span className="text-sm text-muted-foreground">
                              {activity.time}
                            </span>
                          </div>
                          {activity.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {activity.description}
                            </p>
                          )}
                        </div>
                      </div>
                      {index < filteredActivities.length - 1 && (
                        <Separator className="my-2" />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 