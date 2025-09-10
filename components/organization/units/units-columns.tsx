"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTableRowActions } from "./data-table-row-actions"
import { Unit } from "./units-schema"
import { format } from "date-fns"
import { 
  Building2, 
  Home, 
  Users, 
  DollarSign, 
  Calendar,
  MapPin,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  EyeOff,
  Ruler,
  User,
  CalendarDays,
  FileText,
  Hash,
  Tag,
  Building,
  Layers,
  BookOpen
} from "lucide-react"

interface CreateColumnsProps {
  onUpdateUnit: (unitId: string, updatedData: Partial<Unit>) => void
  onUpdateUnitData: (unitId: string, updatedData: Partial<Unit>) => void
  onRemoveUnit: (unitId: string) => void
}

export const createColumns = ({
  onUpdateUnit,
  onUpdateUnitData,
  onRemoveUnit,
}: CreateColumnsProps): ColumnDef<Unit>[] => [

  {
    accessorKey: "unitNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Unit Number" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <Home className="mr-2 h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{row.getValue("unitNumber")}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "buildingNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Building Number" />
    ),
    cell: ({ row }) => {
      const buildingNumber = row.getValue("buildingNumber") as string
      return (
        <div className="flex items-center">
          <Building className="mr-2 h-4 w-4 text-muted-foreground" />
          <span className="font-mono text-sm">{buildingNumber || "—"}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "buildingName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Building Name" />
    ),
    cell: ({ row }) => {
      const buildingName = row.getValue("buildingName") as string
      return (
        <div className="flex items-center">
          <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{buildingName || "—"}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "rentableSqft",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Rentable Sq Ft" />
    ),
    cell: ({ row }) => {
      const rentableSqft = row.getValue("rentableSqft") as number | string | null
      
      // Convert to number if it's a string
      const rentableSqftNum = typeof rentableSqft === 'string' ? parseFloat(rentableSqft) : rentableSqft
      
      return (
        <div className="flex items-center">
          <Ruler className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {rentableSqftNum ? `${rentableSqftNum.toLocaleString()} sq ft` : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "marketRent",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Market Rent" />
    ),
    cell: ({ row }) => {
      const marketRent = row.getValue("marketRent") as number
      return (
        <div className="flex items-center">
          <span>
            {marketRent ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(marketRent) : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "maximumOccs",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Max Occupants" />
    ),
    cell: ({ row }) => {
      const maximumOccs = row.getValue("maximumOccs") as number
      return (
        <div className="flex items-center">
          <Users className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{maximumOccs || "—"}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "vacant",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Vacant" />
    ),
    cell: ({ row }) => {
      const vacant = row.getValue("vacant") as boolean
      return (
        <Badge variant={vacant ? "outline" : "secondary"}>
          {vacant ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "available",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Available" />
    ),
    cell: ({ row }) => {
      const available = row.getValue("available") as boolean
      return (
        <Badge variant={available ? "outline" : "secondary"}>
          {available ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "floorplanName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Floorplan" />
    ),
    cell: ({ row }) => {
      const floorplanName = row.getValue("floorplanName") as string
      return (
        <div className="flex items-center">
          <Layers className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{floorplanName || "—"}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "floorplanId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Floorplan ID" />
    ),
    cell: ({ row }) => {
      const floorplanId = row.getValue("floorplanId") as string
      return (
        <div className="flex items-center">
          <Layers className="mr-2 h-4 w-4 text-muted-foreground" />
          <span className="font-mono text-sm">{floorplanId || "—"}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "unitId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Unit ID" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <Hash className="mr-2 h-4 w-4 text-muted-foreground" />
          <span className="font-mono text-sm">{row.getValue("unitId")}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "unitReserved",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Reserved" />
    ),
    cell: ({ row }) => {
      const unitReserved = row.getValue("unitReserved") as boolean
      return (
        <Badge variant={unitReserved ? "secondary" : "outline"}>
          {unitReserved ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "availableDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Available Date" />
    ),
    cell: ({ row }) => {
      const availableDate = row.getValue("availableDate") as string
      return (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {availableDate ? format(new Date(availableDate), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "city",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="City" />
    ),
    cell: ({ row }) => {
      const city = row.getValue("city") as string
      return (
        <div className="flex items-center">
          <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{city || "—"}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "state",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="State" />
    ),
    cell: ({ row }) => {
      const state = row.getValue("state") as string
      return (
        <span>{state || "—"}</span>
      )
    },
  },
  {
    accessorKey: "zip",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="ZIP" />
    ),
    cell: ({ row }) => {
      const zip = row.getValue("zip") as string
      return (
        <span className="font-mono text-sm">{zip || "—"}</span>
      )
    },
  },
  {
    accessorKey: "county",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="County" />
    ),
    cell: ({ row }) => {
      const county = row.getValue("county") as string
      return (
        <span>{county || "—"}</span>
      )
    },
  },
  {
    accessorKey: "country",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Country" />
    ),
    cell: ({ row }) => {
      const country = row.getValue("country") as string
      return (
        <span>{country || "US"}</span>
      )
    },
  },
  {
    accessorKey: "mobility",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Mobility" />
    ),
    cell: ({ row }) => {
      const mobility = row.getValue("mobility") as boolean
      return (
        <Badge variant={mobility ? "outline" : "secondary"}>
          {mobility ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "hearing",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Hearing" />
    ),
    cell: ({ row }) => {
      const hearing = row.getValue("hearing") as boolean
      return (
        <Badge variant={hearing ? "outline" : "secondary"}>
          {hearing ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "vision",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Vision" />
    ),
    cell: ({ row }) => {
      const vision = row.getValue("vision") as boolean
      return (
        <Badge variant={vision ? "outline" : "secondary"}>
          {vision ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "unitDeleted",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Deleted" />
    ),
    cell: ({ row }) => {
      const unitDeleted = row.getValue("unitDeleted") as boolean
      return (
        <Badge variant={unitDeleted ? "destructive" : "outline"}>
          {unitDeleted ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "deathOnPremise",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Death on Premise" />
    ),
    cell: ({ row }) => {
      const deathOnPremise = row.getValue("deathOnPremise") as boolean
      return (
        <Badge variant={deathOnPremise ? "destructive" : "outline"}>
          {deathOnPremise ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "dateOfDeath",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Date of Death" />
    ),
    cell: ({ row }) => {
      const dateOfDeath = row.getValue("dateOfDeath") as string
      return (
        <div className="flex items-center">
          <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {dateOfDeath ? format(new Date(dateOfDeath), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "deathNotes",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Death Notes" />
    ),
    cell: ({ row }) => {
      const deathNotes = row.getValue("deathNotes") as string
      return (
        <div className="max-w-[200px] overflow-x-auto scrollbar-hide">
          <span className="whitespace-nowrap">
            {deathNotes || "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "parcelId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Parcel ID" />
    ),
    cell: ({ row }) => {
      const parcelId = row.getValue("parcelId") as string
      return (
        <span className="font-mono text-sm">{parcelId || "—"}</span>
      )
    },
  },
  {
    accessorKey: "unitDesignationId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Designation ID" />
    ),
    cell: ({ row }) => {
      const unitDesignationId = row.getValue("unitDesignationId") as string
      return (
        <span className="font-mono text-sm">{unitDesignationId || "—"}</span>
      )
    },
  },
  {
    accessorKey: "unitDesignationName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Designation Name" />
    ),
    cell: ({ row }) => {
      const unitDesignationName = row.getValue("unitDesignationName") as string
      return (
        <span>{unitDesignationName || "—"}</span>
      )
    },
  },
  {
    accessorKey: "unitDesignationGroupName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Designation Group" />
    ),
    cell: ({ row }) => {
      const unitDesignationGroupName = row.getValue("unitDesignationGroupName") as string
      return (
        <span>{unitDesignationGroupName || "—"}</span>
      )
    },
  },
  {
    accessorKey: "notes",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Notes" />
    ),
    cell: ({ row }) => {
      const notes = row.getValue("notes") as string
      return (
        <div className="max-w-[200px] overflow-x-auto scrollbar-hide">
          <span className="whitespace-nowrap">
            {notes || "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "picUnitNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="PIC Unit Number" />
    ),
    cell: ({ row }) => {
      const picUnitNumber = row.getValue("picUnitNumber") as string
      return (
        <span className="font-mono text-sm">{picUnitNumber || "—"}</span>
      )
    },
  },
  {
    accessorKey: "buildingEntranceNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Entrance Number" />
    ),
    cell: ({ row }) => {
      const buildingEntranceNumber = row.getValue("buildingEntranceNumber") as string
      return (
        <span>{buildingEntranceNumber || "—"}</span>
      )
    },
  },
  {
    accessorKey: "reasonNotAvailable",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Not Available Reason" />
    ),
    cell: ({ row }) => {
      const reasonNotAvailable = row.getValue("reasonNotAvailable") as string
      return (
        <div className="max-w-[200px] overflow-x-auto scrollbar-hide">
          <span className="whitespace-nowrap">
            {reasonNotAvailable || "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "unitMadeReadyDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Made Ready Date" />
    ),
    cell: ({ row }) => {
      const unitMadeReadyDate = row.getValue("unitMadeReadyDate") as string
      return (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {unitMadeReadyDate ? format(new Date(unitMadeReadyDate), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "unitExpectedMoveinDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Expected Move-in" />
    ),
    cell: ({ row }) => {
      const unitExpectedMoveinDate = row.getValue("unitExpectedMoveinDate") as string
      return (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {unitExpectedMoveinDate ? format(new Date(unitExpectedMoveinDate), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "onNoticeForDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="On Notice Date" />
    ),
    cell: ({ row }) => {
      const onNoticeForDate = row.getValue("onNoticeForDate") as string
      return (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {onNoticeForDate ? format(new Date(onNoticeForDate), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "propertyNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Property Number" />
    ),
    cell: ({ row }) => {
      const propertyNumber = row.getValue("propertyNumber") as string
      return (
        <span className="font-mono text-sm">{propertyNumber || "—"}</span>
      )
    },
  },
  {
    accessorKey: "fpReportUnitOccupancy",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="FP Report Occupancy" />
    ),
    cell: ({ row }) => {
      const fpReportUnitOccupancy = row.getValue("fpReportUnitOccupancy") as boolean
      return (
        <Badge variant={fpReportUnitOccupancy ? "outline" : "secondary"}>
          {fpReportUnitOccupancy ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "unitHoldStatus",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Hold Status" />
    ),
    cell: ({ row }) => {
      const unitHoldStatus = row.getValue("unitHoldStatus") as boolean
      return (
        <Badge variant={unitHoldStatus ? "destructive" : "outline"}>
          {unitHoldStatus ? "On Hold" : "Available"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "unitHoldUntil",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Hold Until" />
    ),
    cell: ({ row }) => {
      const unitHoldUntil = row.getValue("unitHoldUntil") as string
      return (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {unitHoldUntil ? format(new Date(unitHoldUntil), "MMM dd, yyyy") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "siteId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Site ID" />
    ),
    cell: ({ row }) => {
      const siteId = row.getValue("siteId") as string
      return (
        <span className="font-mono text-sm">{siteId || "—"}</span>
      )
    },
  },
  {
    accessorKey: "syncDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Last Sync" />
    ),
    cell: ({ row }) => {
      const syncDate = row.getValue("syncDate") as string
      return (
        <div className="flex items-center">
          <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>
            {syncDate ? format(new Date(syncDate), "MMM dd, yyyy 'at' h:mm a") : "—"}
          </span>
        </div>
      )
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => (
      <DataTableRowActions
        row={row}
        onUpdateUnit={onUpdateUnit}
        onUpdateUnitData={onUpdateUnitData}
        onRemoveUnit={onRemoveUnit}
      />
    ),
  },
] 