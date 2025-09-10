import type React from "react"
import { 
  TagIcon, 
  Percent, 
  ChevronRight,
  Zap,
  Package,
  Snowflake,
  Flame,
  Droplets,
  Droplet,
  Settings,
  Monitor,
  Lightbulb,
  Building,
  Nut,
  Anchor,
  Hammer,
  Shield,
  Stethoscope,
  Thermometer,
  TrendingUp
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

type BannerType = "frequently-purchased" | "default" | "scout-exclusive" | "category" | "top-deals"

interface BannerProps {
  type: BannerType
  category?: string
  onViewAll?: () => void
  maxSavings?: string
  productCount?: number
}

export const Banner: React.FC<BannerProps> = ({ type, category, onViewAll, maxSavings, productCount }) => {
  // Category icon mapping
  const getCategoryIcon = (categoryName: string) => {
    const iconMap: { [key: string]: any } = {
      // Appliances
      'Appliances': Zap,
      'Dish Washer': Package,
      'Dryers': Snowflake,
      'Refrigerators': Package,
      'Stoves': Flame,
      'Washer': Droplets,
      
      // Plumbing
      'Bathroom Plumbing': Droplet,
      'Kitchen Plumbing': Droplet,
      'Institutional and Utility Sinks & Faucets': Droplet,
      'Plumbing Parts & Supplies': Settings,
      'Pipe & Tubing': Settings,
      'Pipe Fittings': Settings,
      'Valves': Settings,
      'Pumps': Settings,
      'Water Heaters': Flame,
      
      // Electrical & Lighting
      'Electrical': Zap,
      'Electronics': Monitor,
      'Lighting & Fans': Lightbulb,
      
      // Building & Hardware
      'Building Supplies': Building,
      'Hardware': Nut,
      'Hangers, Strut & Fasteners': Anchor,
      'Tools': Hammer,
      
      // Safety & Security
      'Safety & Security': Shield,
      
      // Health & Personal Care
      'Health & Personal Care': Stethoscope,
      
      // HVAC
      'Heating & Cooling': Thermometer,
    }
    
    return iconMap[categoryName] || Package // Default icon
  }

  if (type === "category" && category) {
    const CategoryIcon = getCategoryIcon(category)
    
    return (
      <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-700 rounded-xl p-4 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <CategoryIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-0.5">{category}</h3>
              <p className="text-sm text-blue-100">
                {maxSavings 
                  ? `Save up to ${maxSavings} on ${category.toLowerCase()}`
                  : `Save up to 9% on ${category.toLowerCase()}`
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex gap-6 text-right">
              <div>
                <div className="text-2xl font-bold">
                  {maxSavings ? (() => {
                    const amount = parseFloat(maxSavings.replace('$', '').replace(',', ''))
                    const rounded = Math.ceil(amount / 100) * 100 // Round up to nearest 100
                    return `$${rounded}`
                  })() : '$100'}
                </div>
                <div className="text-xs text-blue-100">Up to savings</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{productCount || 50}+</div>
                <div className="text-xs text-blue-100">Products</div>
              </div>
            </div>
            {onViewAll && (
              <button
                onClick={onViewAll}
                className="px-4 py-2 text-sm font-semibold text-blue-700 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <span>View All</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (type === "top-deals") {
    return (
      <div className="bg-gradient-to-r from-green-700 to-green-800 rounded-xl p-4 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-0.5">Frequently Purchased Items</h3>
              <p className="text-sm text-green-100">You Ordered 10+ times</p>
            </div>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <div className="text-2xl font-bold">$700+</div>
              <div className="text-xs text-green-100">Max savings</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{productCount || 12}+</div>
              <div className="text-xs text-green-100">Products</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (type === "frequently-purchased") {
    return (
      <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-700 rounded-xl p-4 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <TagIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-0.5">Top Deals for You</h3>
              <p className="text-sm text-blue-100">Save up to 20% on market prices - Best prices from trusted vendors</p>
            </div>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <div className="text-2xl font-bold">20%</div>
              <div className="text-xs text-blue-100">Max savings</div>
            </div>
            <div>
              <div className="text-2xl font-bold">100+</div>
              <div className="text-xs text-blue-100">Vendors</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (type === "scout-exclusive") {
    return (
      <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-700 rounded-xl p-4 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Percent className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-0.5">Scout Exclusive Discounts</h3>
              <p className="text-sm text-blue-100">Save up to 9% with Scout's exclusive discounts</p>
            </div>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <div className="text-2xl font-bold">$2M+</div>
              <div className="text-xs text-blue-100">Annual savings</div>
            </div>
            <div>
              <div className="text-2xl font-bold">15K+</div>
              <div className="text-xs text-blue-100">Properties served</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Default banner (Scout Exclusive Discounts)
  return (
    <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-700 rounded-xl p-4 text-white mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-lg">
            <Percent className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-0.5">Scout Exclusive Discounts</h3>
            <p className="text-sm text-blue-100">Save up to 25% with Scout's exclusive discounts</p>
          </div>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <div className="text-2xl font-bold">$2M+</div>
            <div className="text-xs text-blue-100">Annual savings</div>
          </div>
          <div>
            <div className="text-2xl font-bold">15K+</div>
            <div className="text-xs text-blue-100">Properties served</div>
          </div>
        </div>
      </div>
    </div>
  )
}
