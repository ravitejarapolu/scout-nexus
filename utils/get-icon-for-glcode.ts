// Map icons to GL code types based on their descriptions
import {
  Thermometer, // HVAC & Boiler
  Wrench, // General repairs
  Droplet, // Plumbing
  Power, // Electrical
  Paintbrush, // Paint
  Hammer, // Carpentry
  Sparkles, // Cleaning
  Lock, // Doors/Locks
  Building2, // Building Exteriors
  Building, // Building Interiors
  Blinds, // Drapes/Blinds
  Snowflake, // Snow removal
  Trees, // Landscaping
  Car, // Garage/Parking
  Fence, // Fence
  Waves, // Pool
  Trash2, // Rubbish
  Lightbulb, // Light fixtures
  Plug, // Appliances
  Grid3x3, // Tiles/Floor
  Home, // Roof
  Fingerprint, // Security/Intercom
  Flame, // Fire protection
  Dumbbell, // Fitness equipment
  Truck, // Site vehicle
  Ruler, // Masonry
  ArrowUpDown, // Elevator
  AlertTriangle, // Emergency
  Bug, // Pest Control
  Glasses, // Glass
  CloudRain, // Gutters
  Refrigerator, // Refrigerators
  SignpostBig, // Signs
  Zap, // Electrical Emergency
  Microscope, // Asbestos
  Soup, // Countertops
  Waypoints, // Turnkey
  Wallpaper, // Wallpaper
  Wind, // Windows
  LucideIcon
} from "lucide-react";

// Define icon constants to avoid repetition
const ICONS = {
  HVAC: Thermometer,
  GENERAL: Wrench,
  PLUMBING: Droplet,
  ELECTRICAL: Power,
  PAINT: Paintbrush,
  CARPENTRY: Hammer,
  CLEANING: Sparkles,
  SECURITY: Lock,
  EXTERIOR: Building2,
  INTERIOR: Building,
  WINDOW: Blinds,
  SNOW: Snowflake,
  LANDSCAPE: Trees,
  PARKING: Car,
  FENCE: Fence,
  POOL: Waves,
  WASTE: Trash2,
  LIGHTING: Lightbulb,
  APPLIANCE: Plug,
  FLOORING: Grid3x3,
  ROOF: Home,
  ACCESS: Fingerprint,
  FIRE: Flame,
  FITNESS: Dumbbell,
  VEHICLE: Truck,
  MASONRY: Ruler,
  ELEVATOR: ArrowUpDown,
  EMERGENCY: AlertTriangle,
  PEST: Bug,
  GLASS: Glasses,
  GUTTER: CloudRain,
  FRIDGE: Refrigerator,
  SIGNS: SignpostBig,
  POWER_EMERGENCY: Zap,
  ASBESTOS: Microscope,
  COUNTER: Soup,
  TURNKEY: Waypoints,
  WALL: Wallpaper,
  WINDOWS: Wind
} as const;

export function getIconForGLCode(description: string): LucideIcon {
  // Convert description to uppercase for exact matching
  const desc = description.toUpperCase().trim();

  // Create a mapping of exact GL code descriptions to icons
  const iconMap: { [key: string]: LucideIcon } = {
    // 6000 series - Repairs & Maintenance
    "R & M - ASBESTOS REMOV.": ICONS.ASBESTOS,
    "R & M - BOILER": ICONS.HVAC,
    "R & M - BLDG EXTERIORS": ICONS.EXTERIOR,
    "R & M - BLDG INTERIORS": ICONS.INTERIOR,
    "R & M - CARPENTRY": ICONS.CARPENTRY,
    "R & M - CARPET CLEANING": ICONS.CLEANING,
    "R & M - CARPET REPAIR": ICONS.FLOORING,
    "R & M - CLEANING": ICONS.CLEANING,
    "R & M - CLEAN. SUPPLIES": ICONS.CLEANING,
    "R & M - COMMON AREA": ICONS.INTERIOR,
    "R & M - COVID 19 RELATED EXPENSE": ICONS.EMERGENCY,
    "R & M - D/W & W/D": ICONS.APPLIANCE,
    "R & M - DOOR/LOCK": ICONS.SECURITY,
    "R & M - DRAPES/BLINDS": ICONS.WINDOW,
    "R & M - ELECTRICAL": ICONS.ELECTRICAL,
    "R & M - ELEVATOR": ICONS.ELEVATOR,
    "R & M - EMERG. REPAIRS": ICONS.EMERGENCY,
    "R & M - FENCE REPAIRS": ICONS.FENCE,
    "R & M - FIRE PROTECTION": ICONS.FIRE,
    "R & M - GARAGE REPAIRS": ICONS.PARKING,
    "R & M - GLASS": ICONS.GLASS,
    "R & M - GUTTER CLEANING": ICONS.GUTTER,
    "R & M - HVAC": ICONS.HVAC,
    "R & M - INTERCOM SYSTEM": ICONS.ACCESS,
    "R & M - LANDSCAPING": ICONS.LANDSCAPE,
    "R & M - MAINT. SUPPLIES": ICONS.GENERAL,
    "R & M - FITNESS EQUIP": ICONS.FITNESS,
    "R & M - PAINT/PLASTER": ICONS.PAINT,
    "R & M - PAINT SUPPLIES": ICONS.PAINT,
    "R & M - PARKING LOT": ICONS.PARKING,
    "R & M - ASPHALT/CEMENT": ICONS.MASONRY,
    "R & M - PEST CONTROL": ICONS.PEST,
    "R & M - PEST CONTROL RUBS": ICONS.PEST,
    "R & M - PLUMBING": ICONS.PLUMBING,
    "R & M - PLUMB. SUPPLIES": ICONS.PLUMBING,
    "R & M - POINTING/MASONRY": ICONS.MASONRY,
    "R & M - POOL REPAIRS": ICONS.POOL,
    "R & M - POOL SUPPLIES": ICONS.POOL,
    "R & M - REFRIGERATORS": ICONS.FRIDGE,
    "R & M - ROOF": ICONS.ROOF,
    "R & M - RUBBISH REMOVAL": ICONS.WASTE,
    "R & M - FLOOR REFINISH": ICONS.FLOORING,
    "R & M - SEWER/ROOTER": ICONS.PLUMBING,
    "R & M - SIGNS": ICONS.SIGNS,
    "R & M - SITE VEHICLE EXPENSE": ICONS.VEHICLE,
    "R & M - SNOW REMOVAL": ICONS.SNOW,
    "R & M - STOVES": ICONS.APPLIANCE,
    "R & M - STRUCTURAL": ICONS.EXTERIOR,
    "R & M - TILES/FLOOR": ICONS.FLOORING,
    "R & M - TUB & COUNTER": ICONS.COUNTER,
    "R & M - TURNKEY": ICONS.TURNKEY,
    "R & M - WALLPAPER": ICONS.WALL,
    "R & M - WATER HEATER": ICONS.PLUMBING,
    "R & M - WELDING": ICONS.GENERAL,
    "R & M - WINDOWS": ICONS.WINDOWS,

    // 6300 series - Contingency
    "CONTINGENCY R&M-HVAC": ICONS.HVAC,
    "CONTINGENCY R&M-EXT MAINT": ICONS.EXTERIOR,
    "CONTINGENCY R&M-INT MAINT": ICONS.INTERIOR,
    "CONTINGENCY R&M OTHER": ICONS.GENERAL,
    "CONTINGENCY R&M-SEC EQUIP": ICONS.ACCESS,
    "R & M - OTHER": ICONS.GENERAL,

    // 8000 series - Replacements & Repairs
    "RR - APPL - STOVES": ICONS.APPLIANCE,
    "RR - APPL - WAT HTR": ICONS.PLUMBING,
    "RR - APPL - D/W": ICONS.APPLIANCE,
    "RR - APPL - REF": ICONS.FRIDGE,
    "RR - APPL - W/D": ICONS.APPLIANCE,
    "RR- CARPET": ICONS.FLOORING,
    "RR - CEILING FANS": ICONS.HVAC,
    "RR - CABINETS": ICONS.CARPENTRY,
    "RR - COUNTERTOPS": ICONS.COUNTER,
    "RR- DOORS/LOCKS": ICONS.SECURITY,
    "RR - DRAPES/BLINDS": ICONS.WINDOW,
    "RR - GARB. DISPOSALS": ICONS.APPLIANCE,
    "RR - GRNDCOV / MULCH": ICONS.LANDSCAPE,
    "RR - GUTTERS & DWNSPTS": ICONS.GUTTER,
    "RR- HVAC": ICONS.HVAC,
    "RR - HVAC COMP": ICONS.HVAC,
    "RR- LIGHT FIXT - EXT": ICONS.LIGHTING,
    "RR - LIGHT FIXT - INT": ICONS.LIGHTING,
    "RR- MICROWAVES": ICONS.APPLIANCE,
    "RR - PLUMBING": ICONS.PLUMBING,
    "RR - SINKS": ICONS.PLUMBING,
    "RR - SUB FLOORS": ICONS.FLOORING,
    "RR - TILE/FLOORING": ICONS.FLOORING,
    "RR - TUBS/SURROUNDS": ICONS.PLUMBING
  };

  // Return the mapped icon or default to Wrench
  return iconMap[desc] || ICONS.GENERAL;
}
  