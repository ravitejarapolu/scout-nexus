"use client"

import Image from "next/image"
import { Tag, Store, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ProductComparisonData } from "@/contexts/product-comparison-context"
import getLogo from "@/utils/get-vendor-logo"
import { Button } from "../ui/button"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { useAuth } from "@/hooks/use-auth"

interface ProductComparisonCardProps {
  productData: ProductComparisonData
}

export function ProductComparisonCard({ productData }: ProductComparisonCardProps) {
  const { isPublicViewActive } = useAuth()
  const { handleAddToPO } = useSharedPOWidget()

  // Generate star rating display
  const renderStars = (rating: number) => {
    if (!rating || rating === 0) return null
    
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="h-3 w-3 fill-yellow-400 text-yellow-400" />)
    }

    // Half star
    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative">
          <Star className="h-3 w-3 text-gray-300" />
          <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          </div>
        </div>
      )
    }

    // Empty stars
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-3 w-3 text-gray-300" />)
    }

    return stars
  }

  const getStockStatusInfo = (stockStatus?: string, stockLevel?: number | null) => {
    if (stockStatus === "L") {
      return {
        text: `Limited Stock${typeof stockLevel === "number" ? ` (${stockLevel} unit${stockLevel === 1 ? "" : "s"})` : ""}`,
        color: "text-yellow-500",
        bg: "bg-yellow-100 dark:bg-yellow-900/20"
      }
    } else if (stockStatus === "O") {
      return {
        text: "Out of Stock",
        color: "text-red-500",
        bg: "bg-red-100 dark:bg-red-900/20"
      }
    } else if (stockStatus === "A") {
      return {
        text: "Available In Store",
        color: "text-blue-500",
        bg: "bg-blue-100 dark:bg-blue-900/20"
      }
    } else {
      return {
        text: "In Stock",
        color: "text-green-500",
        bg: "bg-green-100 dark:bg-green-900/20"
      }
    }
  }

  const stockInfo = getStockStatusInfo(productData.stockStatus, productData.stockLevel)
  console.log(productData.price)

  return (
    <Card className="bg-scout-slate-800 border-scout-slate-600 max-w-md">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Product Image */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
              <Image
                src={productData.image || "/placeholder.svg"}
                alt={productData.name}
                width={80}
                height={80}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="flex-1 min-w-0">
            {/* Vendor */}
            <div className="flex items-center gap-2 mb-2">
              <img 
                src={getLogo(productData.vendor || "Scout")} 
                alt={productData.vendor || "Scout"} 
                className="w-4 h-4 object-contain" 
              />
              <span className="text-xs text-scout-slate-400">
                {productData.vendor || "Scout Purchasing Program"}
              </span>
            </div>

            {/* Product Name */}
            <h3 className="font-medium text-scout-slate-100 text-sm mb-1 line-clamp-2">
              {productData.name}
            </h3>

            {/* SKU */}
            <p className="text-xs text-scout-slate-400 mb-2">
              SKU: {productData.sku}
            </p>

            {/* Price */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-400 font-semibold flex items-center text-sm">
                <Tag className="w-3 h-3 mr-1" />
                {/* price is in cents */}
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(productData.price)}
              </span>
              {productData.uom && (
                <span className="text-xs text-scout-slate-400">
                  / {productData.uom}
                </span>
              )}
            </div>

            {/* Rating */}
            {productData.rating && productData.rating > 0 && (
              <div className="flex items-center gap-1 mb-2">
                <div className="flex">
                  {renderStars(productData.rating)}
                </div>
                <span className="text-xs text-scout-slate-400">
                  ({productData.rating})
                </span>
              </div>
            )}

            {/* Stock Status */}
            <Badge 
              variant="outline" 
              className={`${stockInfo.bg} ${stockInfo.color} border-current text-xs`}
            >
              <Store className="w-3 h-3 mr-1" />
              {stockInfo.text}
            </Badge>

            {/* Shipping Info */}
            {productData.shippingInfo && (
              <p className="text-xs text-scout-slate-400 mt-2">
                {productData.shippingInfo}
              </p>
            )}

            {/* Order Frequency */}
            {productData.orderFrequency && (
              <p className="text-xs text-scout-slate-400 mt-1">
                {productData.orderFrequency}
              </p>
            )}
          </div>
        </div>

        {/* Add to PO Button */}
        <Button className="mt-4 bg-primary hover:bg-primary/90 text-white rounded-full w-full h-9" onClick={() => handleAddToPO({...productData, id: productData.productId})}>
          {isPublicViewActive ? "Add to Cart" : "Add to PO"}
        </Button>

      </CardContent>
    </Card>
  )
} 