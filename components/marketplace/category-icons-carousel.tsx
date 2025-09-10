"use client"

import { useEffect, useState, useRef } from "react"
import { Product } from "@/types"
import { Badge } from "@/components/ui/badge"
import {
  ChevronLeft,
  ChevronRight,
  // Appliances
  Zap,
  Package,
  Snowflake,
  Flame,
  Droplets,
  // Plumbing
  Droplet,
  Settings,
  // Electrical & Lighting
  Monitor,
  Lightbulb,
  // Building & Hardware
  Building,
  Nut,
  Anchor,
  Hammer,
  // Safety & Security
  Shield,
  // Health & Personal Care
  Stethoscope,
  // HVAC
  Thermometer,
  // Hospitality
  Hotel,
  // Janitorial
  Wrench,
  // Paint & Flooring
  Palette,
  Paintbrush,
  // Adhesives & Sealants
  Sparkles,
  // Drinking Fountains
  // Gauges & Thermometers
  Gauge,
  // Default
  ShoppingBag
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface CategoryIconsCarouselProps {
  products: Product[]
  onCategorySelect: (category: string) => void
}

export function CategoryIconsCarousel({ products, onCategorySelect }: CategoryIconsCarouselProps) {
  const [categories, setCategories] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data.categories || [])
        } else {
          // Fallback to extracting from products if API fails
          const fallbackCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean))) as string[]
          setCategories(fallbackCategories)
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        // Fallback to extracting from products
        const fallbackCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean))) as string[]
        setCategories(fallbackCategories)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [products])

  // Update arrow visibility when categories change or component mounts
  useEffect(() => {
    if (!isLoading && scrollContainerRef.current) {
      const container = scrollContainerRef.current
      const { scrollWidth, clientWidth } = container
      setShowLeftArrow(false)
      setShowRightArrow(scrollWidth > clientWidth)
    }
  }, [categories, isLoading])

  // Get Lucide React icon for each category
  const getCategoryIcon = (category: string) => {
    const iconMap: { [key: string]: any } = {
      // Appliances
      'Appliances': Zap,
      'Dish Washer': Package,
      'Dryer': Snowflake,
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

      // Hospitality
      'Hospitality': Hotel,

      // Janitorial
      'Janitorial': Wrench,

      // Paint & Flooring
      'Paint': Palette,
      'Paint, Equipment & Supplies': Paintbrush,
      'Flooring': Building,

      // Adhesives & Sealants
      'Adhesives & Sealants': Sparkles,

      // Drinking Fountains
      'Drinking Fountains & Bottle Filling Stations': Droplet,

      // Gauges & Thermometers
      'Gauges & Thermometers': Gauge,

      // Default
      'default': ShoppingBag,
    }

    return iconMap[category] || iconMap['default']
  }

  const getCategoryBackgroundColor = (category: string) => {
    const colorMap: { [key: string]: string } = {
      // Appliances - Darker orange
      'Appliances': 'hsl(25, 95%, 95%)',
      'Dish Washer': 'hsl(25, 95%, 95%)',
      'Dryer': 'hsl(25, 95%, 95%)',
      'Refrigerators': 'hsl(25, 95%, 95%)',
      'Stoves': 'hsl(25, 95%, 95%)',
      'Washer': 'hsl(25, 95%, 95%)',

      // Plumbing - Darker green
      'Bathroom Plumbing': 'hsl(142, 76%, 95%)',
      'Kitchen Plumbing': 'hsl(142, 76%, 95%)',
      'Institutional and Utility Sinks & Faucets': 'hsl(142, 76%, 95%)',
      'Plumbing Parts & Supplies': 'hsl(142, 76%, 95%)',
      'Pipe & Tubing': 'hsl(142, 76%, 95%)',
      'Pipe Fittings': 'hsl(142, 76%, 95%)',
      'Valves': 'hsl(142, 76%, 95%)',
      'Pumps': 'hsl(142, 76%, 95%)',
      'Water Heaters': 'hsl(142, 76%, 95%)',

      // Electrical - Darker yellow
      'Electrical': 'hsl(48, 96%, 95%)',
      'Electronics': 'hsl(330, 85%, 95%)',
      'Lighting & Fans': 'hsl(48, 96%, 95%)',

      // Building & Hardware - Darker gray
      'Building Supplies': 'hsl(220, 13%, 95%)',
      'Hardware': 'hsl(220, 13%, 95%)',
      'Hangers, Strut & Fasteners': 'hsl(220, 13%, 95%)',
      'Tools': 'hsl(220, 13%, 95%)',

      // Safety - Darker red
      'Safety & Security': 'hsl(0, 84%, 95%)',

      // Health - Darker pink
      'Health & Personal Care': 'hsl(330, 85%, 95%)',

      // HVAC - Darker purple
      'Heating & Cooling': 'hsl(270, 85%, 95%)',

      // Hospitality - Darker indigo
      'Hospitality': 'hsl(240, 85%, 95%)',

      // Janitorial - Darker teal
      'Janitorial': 'hsl(180, 85%, 95%)',

      // Paint & Flooring - Darker orange-yellow
      'Paint': 'hsl(25, 95%, 95%)',
      'Paint, Equipment & Supplies': 'hsl(25, 95%, 95%)',
      'Flooring': 'hsl(48, 96%, 95%)',

      // Adhesives - Darker blue
      'Adhesives & Sealants': 'hsl(210, 85%, 95%)',

      // Drinking Fountains - Darker purple
      'Drinking Fountains & Bottle Filling Stations': 'hsl(270, 85%, 95%)',

      // Gauges - Darker teal
      'Gauges & Thermometers': 'hsl(180, 85%, 95%)',

      // Default
      'default': 'hsl(220, 13%, 95%)',
    }

    return colorMap[category] || colorMap['default']
  }

  const getCategoryTextColor = (category: string) => {
    const colorMap: { [key: string]: string } = {
      // Appliances - Dark orange text
      'Appliances': 'hsl(25, 95%, 25%)',
      'Dish Washer': 'hsl(25, 95%, 25%)',
      'Dryer': 'hsl(25, 95%, 25%)',
      'Refrigerators': 'hsl(25, 95%, 25%)',
      'Stoves': 'hsl(25, 95%, 25%)',
      'Washer': 'hsl(25, 95%, 25%)',

      // Plumbing - Dark green text
      'Bathroom Plumbing': 'hsl(142, 76%, 25%)',
      'Kitchen Plumbing': 'hsl(142, 76%, 25%)',
      'Institutional and Utility Sinks & Faucets': 'hsl(142, 76%, 25%)',
      'Plumbing Parts & Supplies': 'hsl(142, 76%, 25%)',
      'Pipe & Tubing': 'hsl(142, 76%, 25%)',
      'Pipe Fittings': 'hsl(142, 76%, 25%)',
      'Valves': 'hsl(142, 76%, 25%)',
      'Pumps': 'hsl(142, 76%, 25%)',
      'Water Heaters': 'hsl(142, 76%, 25%)',

      // Electrical - Dark yellow text
      'Electrical': 'hsl(48, 96%, 25%)',
      'Electronics': 'hsl(330, 85%, 30%)',
      'Lighting & Fans': 'hsl(48, 96%, 25%)',

      // Building & Hardware - Dark gray text
      'Building Supplies': 'hsl(220, 13%, 25%)',
      'Hardware': 'hsl(220, 13%, 25%)',
      'Hangers, Strut & Fasteners': 'hsl(220, 13%, 25%)',
      'Tools': 'hsl(220, 13%, 25%)',

      // Safety - Dark red text
      'Safety & Security': 'hsl(0, 84%, 30%)',

      // Health - Dark pink text
      'Health & Personal Care': 'hsl(330, 85%, 30%)',

      // HVAC - Dark purple text
      'Heating & Cooling': 'hsl(270, 85%, 30%)',

      // Hospitality - Dark indigo text
      'Hospitality': 'hsl(240, 85%, 30%)',

      // Janitorial - Dark teal text
      'Janitorial': 'hsl(180, 85%, 30%)',

      // Paint & Flooring - Dark orange-yellow text
      'Paint': 'hsl(25, 95%, 25%)',
      'Paint, Equipment & Supplies': 'hsl(25, 95%, 25%)',
      'Flooring': 'hsl(48, 96%, 25%)',

      // Adhesives - Dark blue text
      'Adhesives & Sealants': 'hsl(210, 85%, 30%)',

      // Drinking Fountains - Dark purple text
      'Drinking Fountains & Bottle Filling Stations': 'hsl(270, 85%, 30%)',

      // Gauges - Dark teal text
      'Gauges & Thermometers': 'hsl(180, 85%, 30%)',

      // Default
      'default': 'hsl(220, 13%, 25%)',
    }

    return colorMap[category] || colorMap['default']
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget
    setScrollPosition(scrollLeft)
    setShowLeftArrow(scrollLeft > 0)
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10)
  }

  const scrollTo = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current
    if (container) {
      const scrollAmount = 200 // Adjust based on your needs
      const newScrollLeft = direction === 'left'
        ? container.scrollLeft - scrollAmount
        : container.scrollLeft + scrollAmount

      container.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      })
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative group">
      {/* Navigation Arrows */}
      {showLeftArrow && (
        <Button
          onClick={() => scrollTo('left')}
          size="sm"
          variant="outline"
          className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/20 hover:bg-black/30 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}

      {showRightArrow && (
        <Button
          onClick={() => scrollTo('right')}
          size="sm"
          variant="outline"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/20 hover:bg-black/30 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}

      {/* Scrollable Container */}
      <div
        className="flex gap-6 overflow-x-auto scrollbar-hide carousel-scroll px-6 h-[140px]"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        onScroll={handleScroll}
        ref={scrollContainerRef}
      >
        {categories.map((category) => {
          const IconComponent = getCategoryIcon(category)
          const backgroundColor = getCategoryBackgroundColor(category)
          const textColor = getCategoryTextColor(category)

          return (
            <button
              key={category}
              onClick={() => onCategorySelect(category)}
              className="w-[100px] flex flex-col items-center gap-3 p-4 rounded-xl transition-all duration-200 group/item flex-shrink-0 hover:shadow-md"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg group-hover/item:shadow-xl transition-all duration-200 group-hover/item:scale-105"
                style={{ backgroundColor }}
              >
                <IconComponent 
                  className="h-10 w-10" 
                  style={{ color: textColor }}
                />
              </div>
              <span 
                className="text-xs font-medium text-center leading-tight h-8 overflow-hidden text-wrap group-hover/item:text-gray-900"
              >
                {category}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
} 