"use client"

import { Row } from "@tanstack/react-table"
import { Pen, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useState } from "react"
import { toast } from "sonner"
import { Unit } from "./units-schema"

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  onUpdateUnit: (unitId: string, updatedData: Partial<Unit>) => void
  onUpdateUnitData: (unitId: string, updatedData: Partial<Unit>) => void
  onRemoveUnit: (unitId: string) => void
}

export function DataTableRowActions<TData>({
  row,
  onUpdateUnit,
  onUpdateUnitData,
  onRemoveUnit,
}: DataTableRowActionsProps<TData>) {
  const unit = row.original as Unit
  const [isEditing, setIsEditing] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [editData, setEditData] = useState({
    unitNumber: unit.unitNumber,
    unitDescription: unit.unitDescription || "",
    buildingName: unit.buildingName || "",
    floorplanName: unit.floorplanName || "",
    marketRent: unit.marketRent || 0,
    grossSqft: unit.grossSqft || 0,
    rentableSqft: unit.rentableSqft || 0,
    maximumOccs: unit.maximumOccs || 0,
    available: unit.available,
    vacant: unit.vacant,
    unitReserved: unit.unitReserved,
    mobility: unit.mobility,
    hearing: unit.hearing,
    vision: unit.vision,
    adr1: unit.adr1 || "",
    adr2: unit.adr2 || "",
    city: unit.city || "",
    state: unit.state || "",
    zip: unit.zip || "",
    notes: unit.notes || "",
  })

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      // Simulate sync operation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      toast.success("Unit synced successfully!", {
        description: `Unit ${unit.unitNumber} has been synchronized with the latest data.`,
        action: {
          label: "View Details",
          onClick: () => console.log("View sync details"),
        },
      })
    } catch (error) {
      toast.error("Failed to sync unit", {
        description: "Please try again or contact support if the problem persists.",
        action: {
          label: "Retry",
          onClick: () => handleSync(),
        },
      })
    } finally {
      setIsSyncing(false)
    }
  }

  const handleSave = async () => {
    try {
      onUpdateUnitData(unit.id, editData)
      setIsEditing(false)
      
      toast.success("Unit updated successfully!", {
        description: `Unit ${unit.unitNumber} has been updated with the new information.`,
        action: {
          label: "Undo",
          onClick: () => {
            // Revert changes
            onUpdateUnitData(unit.id, unit)
          },
        },
      })
    } catch (error) {
      toast.error("Failed to update unit", {
        description: "Please try again or contact support if the problem persists.",
        action: {
          label: "Retry",
          onClick: () => handleSave(),
        },
      })
    }
  }

  const handleDelete = async () => {
    try {
      onRemoveUnit(unit.id)
      
      toast.success("Unit deleted successfully!", {
        description: `Unit ${unit.unitNumber} has been removed from the system.`,
        action: {
          label: "Undo",
          onClick: () => {
            // Restore unit
            onUpdateUnitData(unit.id, unit)
          },
        },
      })
    } catch (error) {
      toast.error("Failed to delete unit", {
        description: "Please try again or contact support if the problem persists.",
        action: {
          label: "Retry",
          onClick: () => handleDelete(),
        },
      })
    }
  }

  return (
    <div className="flex items-center gap-1">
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
            <SheetTitle>Edit Unit</SheetTitle>
            <SheetDescription>
              Make changes to the unit details here. Click save when you're done.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unitNumber">Unit Number</Label>
                <Input
                  id="unitNumber"
                  value={editData.unitNumber}
                  onChange={(e) => setEditData({ ...editData, unitNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buildingName">Building</Label>
                <Input
                  id="buildingName"
                  value={editData.buildingName}
                  onChange={(e) => setEditData({ ...editData, buildingName: e.target.value })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="unitDescription">Description</Label>
              <Input
                id="unitDescription"
                value={editData.unitDescription}
                onChange={(e) => setEditData({ ...editData, unitDescription: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="floorplanName">Floorplan</Label>
                <Input
                  id="floorplanName"
                  value={editData.floorplanName}
                  onChange={(e) => setEditData({ ...editData, floorplanName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="marketRent">Market Rent</Label>
                <Input
                  id="marketRent"
                  type="number"
                  value={editData.marketRent}
                  onChange={(e) => setEditData({ ...editData, marketRent: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="grossSqft">Gross Sq Ft</Label>
                <Input
                  id="grossSqft"
                  type="number"
                  value={editData.grossSqft}
                  onChange={(e) => setEditData({ ...editData, grossSqft: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rentableSqft">Rentable Sq Ft</Label>
                <Input
                  id="rentableSqft"
                  type="number"
                  value={editData.rentableSqft}
                  onChange={(e) => setEditData({ ...editData, rentableSqft: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maximumOccs">Max Occupants</Label>
                <Input
                  id="maximumOccs"
                  type="number"
                  value={editData.maximumOccs}
                  onChange={(e) => setEditData({ ...editData, maximumOccs: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Status</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="available"
                    checked={editData.available}
                    onCheckedChange={(checked) => setEditData({ ...editData, available: checked })}
                  />
                  <Label htmlFor="available">Available</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="vacant"
                    checked={editData.vacant}
                    onCheckedChange={(checked) => setEditData({ ...editData, vacant: checked })}
                  />
                  <Label htmlFor="vacant">Vacant</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="unitReserved"
                    checked={editData.unitReserved}
                    onCheckedChange={(checked) => setEditData({ ...editData, unitReserved: checked })}
                  />
                  <Label htmlFor="unitReserved">Reserved</Label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Accessibility Features</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="mobility"
                    checked={editData.mobility}
                    onCheckedChange={(checked) => setEditData({ ...editData, mobility: checked })}
                  />
                  <Label htmlFor="mobility">Mobility</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="hearing"
                    checked={editData.hearing}
                    onCheckedChange={(checked) => setEditData({ ...editData, hearing: checked })}
                  />
                  <Label htmlFor="hearing">Hearing</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="vision"
                    checked={editData.vision}
                    onCheckedChange={(checked) => setEditData({ ...editData, vision: checked })}
                  />
                  <Label htmlFor="vision">Vision</Label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Address Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adr1">Address Line 1</Label>
                  <Input
                    id="adr1"
                    value={editData.adr1}
                    onChange={(e) => setEditData({ ...editData, adr1: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adr2">Address Line 2</Label>
                  <Input
                    id="adr2"
                    value={editData.adr2}
                    onChange={(e) => setEditData({ ...editData, adr2: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={editData.city}
                    onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={editData.state}
                    onChange={(e) => setEditData({ ...editData, state: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    value={editData.zip}
                    onChange={(e) => setEditData({ ...editData, zip: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={editData.notes}
                onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">
                Save changes
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      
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