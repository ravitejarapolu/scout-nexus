import {
  CheckCircle,
  AlertCircle,
  Building2,
  MapPin,
  Database,
  Globe,
} from "lucide-react"

export const syncStatuses = [
  {
    value: "synced",
    label: "Synced",
    icon: CheckCircle,
  },
  {
    value: "not-synced",
    label: "Not Synced",
    icon: AlertCircle,
  },
]

export const propertyTypes = [
  {
    value: "residential",
    label: "Residential",
    icon: Building2,
  },
  {
    value: "commercial",
    label: "Commercial",
    icon: Building2,
  },
  {
    value: "mixed",
    label: "Mixed Use",
    icon: Building2,
  },
]

export const locations = [
  {
    value: "north",
    label: "North",
    icon: MapPin,
  },
  {
    value: "south",
    label: "South",
    icon: MapPin,
  },
  {
    value: "east",
    label: "East",
    icon: MapPin,
  },
  {
    value: "west",
    label: "West",
    icon: MapPin,
  },
] 