"use client"

import { Row } from "@tanstack/react-table"
import { Pen, Trash2, RefreshCw, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { useState } from "react"
import { Property } from "./property-schema"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { UnitsDataTable } from "../units/units-data-table"
import { useOptimizedSyncStatus } from "@/hooks/use-sync-status-optimized"

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  onUpdateProperty?: () => void
  onUpdatePropertyData?: (propertyId: string, updatedData: any) => void
  onRemoveProperty?: (propertyId: string) => void
  onRefreshProperties?: () => void
  onStartSyncPolling?: () => void
  onStopSyncPolling?: () => void
}

export function DataTableRowActions<TData>({
  row,
  onUpdateProperty,
  onUpdatePropertyData,
  onRemoveProperty,
  onRefreshProperties,
  onStartSyncPolling,
  onStopSyncPolling,
}: DataTableRowActionsProps<TData>) {
  const property = row.original as Property
  const [isEditing, setIsEditing] = useState(false)
  const [showUnitsModal, setShowUnitsModal] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property>(property)

  // Use optimized sync status hook
  const { syncStatus, startSync, isUnitSyncing, isBudgetSyncing } = useOptimizedSyncStatus(property.id, {
    syncStatus: property.syncStatus || 'idle',
    budgetSyncStatus: property.budgetSyncStatus || 'idle',
    unitCount: property.unitCount,
    lastSyncAt: property.lastSyncAt,
    lastBudgetSyncAt: property.lastBudgetSyncAt
  })



  const handleSync = async () => {
    try {
      // Simulate sync operation
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast("Property synced successfully", {
        description: "All property data has been synchronized with the external system.",
        action: {
          label: "View Details",
          onClick: () => console.log("View sync details"),
        },
      })
      onUpdateProperty?.()
    } catch (error) {
      toast("Sync failed", {
        description: "There was an error syncing the property. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleSync(),
        },
      })
    }
  }

  const handleSave = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      onUpdatePropertyData?.(property.id, editingProperty)
      
      toast("Property updated successfully", {
        description: "The property details have been saved.",
        action: {
          label: "Undo",
          onClick: () => console.log("Undo update"),
        },
      })
      
      setIsEditing(false)
    } catch (error) {
      toast("Update failed", {
        description: "There was an error updating the property. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleSave(),
        },
      })
    }
  }

  const handleDelete = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      onRemoveProperty?.(property.id)
      
      toast("Property deleted successfully", {
        description: "The property has been removed from the system.",
        action: {
          label: "Undo",
          onClick: () => console.log("Undo delete"),
        },
      })
    } catch (error) {
      toast("Delete failed", {
        description: "There was an error deleting the property. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleDelete(),
        },
      })
    }
  }

  const handleSyncUnits = async () => {
    try {
      // Call the Inngest-powered sync units API
      const response = await fetch(`/api/organization/properties/${property.id}/sync-units`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to start units sync')
      }

      const result = await response.json()

      // Show success toast for sync initiation
      toast.success("Units sync started", {
        description: `Sync process has been initiated for ${property.propertyName}. This may take a few minutes to complete.`,
        action: {
          label: "View Progress",
          onClick: () => console.log("View sync progress for event:", result.data.eventId),
        },
      })

      // Start sync monitoring (handled automatically by optimized hook)
      startSync('unit')

      // No need for manual polling - sync status updates come via webhooks
      // The optimized hook will handle status updates automatically
    } catch (error: any) {
      console.error('Units sync error:', error)

      // Show error toast
      toast.error("Units sync failed", {
        description: error.message.includes("No active integrations") 
          ? "RealPage integration not activated for this property. Please contact RealPage support to activate the integration."
          : "There was an error starting the units sync process. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleSyncUnits(),
        },
      })
    }
  }

  // Check if property has units or is currently syncing
  const hasUnits = (syncStatus.unitCount && syncStatus.unitCount > 0) || (property.unitCount && property.unitCount > 0)
  const isCurrentlySyncing = isUnitSyncing || isBudgetSyncing
  
  // Get sync status message
  const getSyncStatusMessage = () => {
    switch (syncStatus.syncStatus) {
      case 'syncing':
        return 'Syncing Units...'
      case 'completed':
        return 'View Units'
      case 'failed':
        return 'Sync Failed'
      case 'idle':
      default:
        return 'Sync Units'
    }
  }



  return (
    <div className="flex items-center gap-1">
      {/* Edit Sheet */}
      <Sheet open={isEditing} onOpenChange={setIsEditing}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            className="h-8 px-2"
          >
            <Pen className="h-3 w-3 mr-1 text-blue-500" />
            Edit
          </Button>
        </SheetTrigger>
        <SheetContent className="w-[600px] sm:w-[700px]">
          <SheetHeader>
            <SheetTitle>Edit Property</SheetTitle>
            <SheetDescription>
              Make changes to the property details here. Click save when you're done.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="propertyName">Property Name</Label>
              <Input
                id="propertyName"
                value={editingProperty.propertyName}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, propertyName: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="locationId">Location ID</Label>
              <Input
                id="locationId"
                value={editingProperty.locationId}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, locationId: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rpId">RealPage ID</Label>
              <Input
                id="rpId"
                value={editingProperty.rpId || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, rpId: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="siteId">Site ID</Label>
              <Input
                id="siteId"
                value={editingProperty.siteId || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, siteId: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="adr1">Address 1</Label>
              <Input
                id="adr1"
                value={editingProperty.adr1 || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, adr1: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="adr2">Address 2</Label>
              <Input
                id="adr2"
                value={editingProperty.adr2 || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, adr2: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={editingProperty.city || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, city: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={editingProperty.state || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, state: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="zip">ZIP</Label>
              <Input
                id="zip"
                value={editingProperty.zip || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, zip: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="county">County</Label>
              <Input
                id="county"
                value={editingProperty.county || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, county: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={editingProperty.country || ""}
                onChange={(e) => setEditingProperty(prev => ({ ...prev, country: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1">
              Save changes
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Units Button - Transform from Sync to View */}
      {hasUnits ? (
        <Dialog open={showUnitsModal} onOpenChange={setShowUnitsModal}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 px-2">
              <Building2 className="h-3 w-3 mr-1 text-purple-500" />
              View Units
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[90vw] h-[90vh] max-w-none max-h-none p-0 flex flex-col">
            <DialogHeader className="p-6 pb-4 flex-shrink-0">
              <DialogTitle>Units for {property.propertyName}</DialogTitle>
              <DialogDescription>
                Manage units associated with this property.
              </DialogDescription>
            </DialogHeader>
            <div className="flex-1 px-6 pb-6 min-h-0">
              <UnitsDataTable propertyId={property.id} />
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncUnits}
            disabled={isCurrentlySyncing}
            className={`h-8 px-2 ${
              syncStatus.syncStatus === 'failed' 
                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' 
                : ''
            }`}
          >
            <RefreshCw className={`h-3 w-3 mr-1 ${
              isCurrentlySyncing 
                ? 'animate-spin text-blue-500' 
                : syncStatus.syncStatus === 'failed'
                ? 'text-red-500'
                : 'text-blue-500'
            }`} />
            {getSyncStatusMessage()}
          </Button>
          
          {syncStatus.syncStatus === 'failed' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSyncUnits}
              disabled={isCurrentlySyncing}
              className="h-8 px-2 text-red-600 hover:text-red-700"
              title="Retry sync"
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          )}
        </div>
      )}



      {/* Delete Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleDelete}
        className="h-8 px-2"
      >
        <Trash2 className="h-3 w-3 mr-1 text-red-500" />
        Delete
      </Button>
    </div>
  )
} 