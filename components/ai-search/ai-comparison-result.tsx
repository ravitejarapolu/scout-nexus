"use client"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, CheckCircle, AlertTriangle, Plus, FileText, Wrench, Target } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { useAuth } from "@/hooks/use-auth"
import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { useSavings } from "@/hooks/use-savings"
import { Check, Tag, Store } from "lucide-react"
import Image from "next/image"
import getLogo from "@/utils/get-vendor-logo"
import { ProductCard } from "@/components/marketplace/product-card"
import { BetterAlternativeCard } from "@/components/ai-search/better-alternative-card"


interface Alternative {
  name: string
  sku: string
  vendor: string
  price: number
  uom: string
  availability: "In Stock" | "Limited Stock" | "Out of Stock" | "Special Order"
  comparison: string
  advantages: string[]
  disadvantages: string[]
  specificationsComparison?: string
}

interface AIComparisonResultProps {
  data: {
    success: boolean
    originalProduct: {
      name: string
      sku: string
      vendor: string
      price: number
      uom: string
      availability: "In Stock" | "Limited Stock" | "Out of Stock" | "Special Order"
      shippingInfo?: string
      shippingDays?: number
    }
    analysis: {
      summary: string
      category: string
      keyFeatures: string[]
      detailedSpecifications?: string
      shippingAnalysis?: string
      deliveryComparison?: string
    }
    foundBetterProduct: boolean
    hasAlternatives: boolean
    alternatives: Alternative[]
    insights: string[]
    recommendations: string[]
    costSavings?: {
      potentialSavings: string
      bestAlternative: {
        name: string
        sku: string
        vendor: string
        price: number
        uom: string
        availability: "In Stock" | "Limited Stock" | "Out of Stock" | "Special Order"
        comparison?: string
        advantages?: string[]
        disadvantages?: string[]
      }
      reason_for_best_alternative: {
        matches: string[]
        does_not_match: string[]
      }
    }
    // Shipping-specific fields
    shippingInsights?: string[]
    shippingRecommendations?: string[]
    shippingRanking?: {
      fastestDelivery: {
        name: string
        sku: string
        vendor: string
        price: number
        uom: string
        shippingInfo?: string
        shippingDays?: number
        availability: "In Stock" | "Limited Stock"
      }
      bestValue: {
        name: string
        sku: string
        vendor: string
        price: number
        uom: string
        shippingInfo?: string
        shippingDays?: number
        availability: "In Stock" | "Limited Stock"
      }
      reason_for_fastest_delivery: {
        deliveryAdvantages: string[]
        deliveryLimitations: string[]
      }
      reason_for_best_value: {
        valueAdvantages: string[]
        valueConsiderations: string[]
      }
    }
  }
}

interface ProductDetails {
  id: string
  image: string
  shippingInfo: string
  orderFrequency?: string
  stockLevel?: number | null
  rating?: number
  category?: string
}

export function AIComparisonResult({ data }: AIComparisonResultProps) {
  const [productDetailsMap, setProductDetailsMap] = useState<Record<string, ProductDetails>>({})
  const [isLoading, setIsLoading] = useState(false)
  const hasFetchedRef = useRef(false)
  const { handleAddToPO } = useSharedPOWidget()

  // Check if this is a shipping-focused comparison
  const isShippingComparison = !!(data.shippingInsights && data.shippingRanking)

  // Get the best alternative for display (unified approach)
  const bestAlternative = useMemo(() => {
    if (isShippingComparison && data.shippingRanking?.fastestDelivery) {
      return data.shippingRanking.fastestDelivery
    }
    return data.costSavings?.bestAlternative
  }, [isShippingComparison, data.shippingRanking?.fastestDelivery, data.costSavings?.bestAlternative])

  // Get the reason for best alternative (unified approach)
  const reasonForBestAlternative = useMemo(() => {
    if (isShippingComparison && data.shippingRanking?.reason_for_fastest_delivery) {
      return {
        matches: data.shippingRanking.reason_for_fastest_delivery.deliveryAdvantages,
        does_not_match: data.shippingRanking.reason_for_fastest_delivery.deliveryLimitations
      }
    }
    return data.costSavings?.reason_for_best_alternative
  }, [isShippingComparison, data.shippingRanking?.reason_for_fastest_delivery, data.costSavings?.reason_for_best_alternative])

  // Calculate shipping speed advantage for shipping comparisons
  const getShippingAdvantage = (alternative: any, originalShippingDays?: number) => {
    if (!isShippingComparison || !alternative?.shippingDays || !originalShippingDays) return null
    const daysDifference = originalShippingDays - alternative.shippingDays
    return daysDifference > 0 ? daysDifference : null
  }

  // Get potential savings text (unified for both cost and shipping)
  const getPotentialSavingsText = () => {
    if (isShippingComparison && data.shippingRanking?.fastestDelivery) {
      const shippingDays = data.shippingRanking.fastestDelivery.shippingDays
      const originalDays = data.originalProduct.shippingDays
      if (shippingDays && originalDays && shippingDays < originalDays) {
        const daysSaved = originalDays - shippingDays
        return `Get your product ${daysSaved} day${daysSaved > 1 ? 's' : ''} faster with this alternative.`
      }
      return "Faster shipping option available with similar specifications."
    }
    return data.costSavings?.potentialSavings
  }

  // Get unique SKUs from alternatives
  const allSkus = useMemo(() => {
    const skus = new Set<string>()
    data.alternatives.forEach(alt => {
      if (alt.sku) skus.add(alt.sku)
    })
    return Array.from(skus).sort()
  }, [data.alternatives])

  // Create a stable key for the useEffect dependency
  const skusKey = useMemo(() => allSkus.join(','), [allSkus])

  // Filter out alternatives that have the same SKU as the best choice
  const filteredAlternatives = useMemo(() => 
    data.alternatives.filter(alternative => {
      if (isShippingComparison && data.shippingRanking?.fastestDelivery) {
        return alternative.sku !== data.shippingRanking.fastestDelivery.sku
      }
      return alternative.sku !== data.costSavings?.bestAlternative?.sku
    }),
    [data.alternatives, isShippingComparison, data.shippingRanking?.fastestDelivery?.sku, data.costSavings?.bestAlternative?.sku]
  )

  // Type guard to check if bestAlternative has shipping properties
  const hasShippingInfo = (alt: any): boolean => {
    return alt && 'shippingInfo' in alt
  }

  // Reset the fetch flag when data changes
  useEffect(() => {
    hasFetchedRef.current = false
  }, [skusKey])

  // Fetch product details for all alternatives - only run once when data is available
  useEffect(() => {
    if (hasFetchedRef.current || isLoading || allSkus.length === 0) return

    const fetchProductDetails = async () => {
      setIsLoading(true)
      hasFetchedRef.current = true
      const detailsMap: Record<string, ProductDetails> = {}
      
      try {
        // Fetch details for all unique SKUs
        const fetchPromises = allSkus.map(async (sku) => {
          try {
            const response = await fetch(`/api/products/sku?sku=${sku}`)
            if (response.ok) {
              const productData = await response.json()
              return {
                sku,
                details: {
                  id: productData.id || sku,
                  image: productData.image || "/placeholder.jpg",
                  shippingInfo: productData.shippingInfo || "Standard shipping",
                  orderFrequency: productData.orderFrequency,
                  stockLevel: productData.stockLevel,
                  rating: productData.rating,
                  category: productData.category || "General",
                }
              }
            }
          } catch (error) {
            console.error(`Error fetching details for SKU ${sku}:`, error)
          }
          
          // Provide fallback data
          return {
            sku,
            details: {
              id: sku,
              image: "/placeholder.jpg",
              shippingInfo: "Standard shipping",
              category: "General",
            }
          }
        })

        const results = await Promise.all(fetchPromises)
        results.forEach(({ sku, details }) => {
          detailsMap[sku] = details
        })
        
        setProductDetailsMap(detailsMap)
      } catch (error) {
        console.error('Error fetching product details:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProductDetails()
  }, [skusKey])

  // Convert alternative to ProductCard format
  const convertAlternativeToProduct = useCallback((alternative: Alternative) => {
    const details = productDetailsMap[alternative.sku]
    
    return {
      id: details?.id || alternative.sku,
      sku: alternative.sku,
      name: alternative.name,
      price: alternative.price * 100, // price is in cents
      image: details?.image || "/placeholder.jpg",
      shippingInfo: details?.shippingInfo || "Standard shipping",
      orderFrequency: details?.orderFrequency,
      uom: alternative.uom,
      vendor: alternative.vendor,
      stockStatus: alternative.availability === "In Stock" ? "I" :
                  alternative.availability === "Limited Stock" ? "L" :
                  alternative.availability === "Out of Stock" ? "O" : "A",
      stockLevel: details?.stockLevel,
      rating: details?.rating,
      category: details?.category || "General"
    }
  }, [productDetailsMap])

  return (
    <div className="space-y-6">
      {/* Original Product Summary */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                {isShippingComparison ? "🚚 Shipping Optimization Analysis" : "Scout AI Analysis Summary"}
                {!data.hasAlternatives && (
                  <Badge variant="default" className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 border-green-200 dark:border-green-900/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {isShippingComparison ? "Fastest Delivery" : "Best Choice"}
                  </Badge>
                )}
              </h3>
              <p className="text-sm text-muted-foreground">{data.analysis.summary}</p>
              
              {/* Shipping-specific info */}
              {isShippingComparison && data.originalProduct.shippingInfo && (
                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    📦 Current Shipping: {data.originalProduct.shippingInfo}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Key Features and Technical Specifications Side by Side */}
          <div className="flex gap-6 min-h-[300px]">
            {/* Key Features */}
            <div className="flex-1">
              <Card className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 h-full flex flex-col">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  Key Features
                </h4>
                <div className="flex-1 overflow-y-auto max-h-80">
                  <ul className="text-sm text-muted-foreground space-y-2">
                    {data.analysis.keyFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="h-3 w-3 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>

            {/* Technical Specifications */}
            {data.analysis.detailedSpecifications && (
              <div className="flex-1">
                <Card className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800 h-full flex flex-col">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-600" />
                    Technical Specifications
                  </h4>
                  <div className="flex-1 overflow-y-auto max-h-80">
                    <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {data.analysis.detailedSpecifications}
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>

          {/* Shipping-specific analysis sections */}
          {isShippingComparison && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {/* Shipping Analysis */}
              {data.analysis.shippingAnalysis && (
                <Card className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <span className="text-xl">🚚</span>
                    Shipping Analysis
                  </h4>
                  <div className="text-sm text-muted-foreground">
                    {data.analysis.shippingAnalysis}
                  </div>
                </Card>
              )}

              {/* Delivery Comparison */}
              {data.analysis.deliveryComparison && (
                <Card className="p-4 bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <span className="text-xl">⚡</span>
                    Delivery Comparison
                  </h4>
                  <div className="text-sm text-muted-foreground">
                    {data.analysis.deliveryComparison}
                  </div>
                </Card>
              )}
            </div>
          )}

          {data.hasAlternatives && data.foundBetterProduct && bestAlternative && (
            <div className={`space-y-4 p-4 rounded-lg ${
              isShippingComparison 
                ? 'bg-blue-50 dark:bg-blue-950/20' 
                : 'bg-green-50 dark:bg-green-950/20'
            }`}>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <CheckCircle className={`h-4 w-4 ${
                  isShippingComparison ? 'text-blue-600' : 'text-green-600'
                }`} />
                <span className={isShippingComparison ? 'text-blue-600' : 'text-green-600'}>
                  {isShippingComparison ? '🚚 Ships Faster' : 'Cost Savings Potential'}
                </span>
              </h4>
              <div className="text-sm text-muted-foreground">
                <p>{getPotentialSavingsText()}</p>
                <p className="mt-1">Best Alternative: {bestAlternative.name}</p>
                
                {/* Best Alternative with Reason Side by Side */}
                <div className="flex gap-6 mt-4 min-h-[600px]">
                  {/* Better Alternative Card */}
                  <div className="flex-shrink-0 w-80">
                    <BetterAlternativeCard
                      alternative={bestAlternative}
                      originalPrice={data.originalProduct.price}
                      originalShippingDays={data.originalProduct.shippingDays}
                      isShippingComparison={isShippingComparison}
                    />
                  </div>
                  
                  {/* Reason for Best Alternative */}
                  {reasonForBestAlternative && (
                    <div className="flex-1">
                      <Card className="p-4 bg-muted/30 border-muted h-full flex flex-col">
                        <div className="flex-1 flex flex-col space-y-4">
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4 text-blue-600" />
                            <h5 className="font-medium text-sm">
                              {isShippingComparison 
                                ? 'Why This is the Best Option' 
                                : 'Why This is the Best Alternative'
                              }
                            </h5>
                          </div>
                          
                          <div className="flex-1 space-y-4 overflow-y-auto">
                            {/* Matches */}
                            {reasonForBestAlternative.matches && reasonForBestAlternative.matches.length > 0 && (
                              <div>
                                <h6 className="font-medium text-green-700 dark:text-green-400 mb-2 flex items-center gap-1 text-sm">
                                  <CheckCircle className="h-3 w-3" />
                                  {isShippingComparison 
                                    ? `Advantages (${reasonForBestAlternative.matches.length})`
                                    : `Specifications Match (${reasonForBestAlternative.matches.length})`
                                  }
                                </h6>
                                <ul className="text-xs text-muted-foreground space-y-1 max-h-40 overflow-y-auto">
                                  {reasonForBestAlternative.matches.map((match, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <Check className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                      <span>{match}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {/* Does Not Match */}
                            {reasonForBestAlternative.does_not_match && reasonForBestAlternative.does_not_match.length > 0 && (
                              <div>
                                <h6 className="font-medium text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-1 text-sm">
                                  <AlertTriangle className="h-3 w-3" />
                                  {isShippingComparison 
                                    ? `Disadvantages (${reasonForBestAlternative.does_not_match.length})`
                                    : `Specification Differences (${reasonForBestAlternative.does_not_match.length})`
                                  }
                                </h6>
                                <ul className="text-xs text-muted-foreground space-y-1 max-h-40 overflow-y-auto">
                                  {reasonForBestAlternative.does_not_match.map((nonMatch, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <AlertTriangle className="h-3 w-3 text-orange-600 mt-0.5 flex-shrink-0" />
                                      <span>{nonMatch}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          
                          {/* Summary */}
                          <div className="pt-2 border-t border-muted mt-auto">
                            <p className="text-xs text-muted-foreground italic">
                              {isShippingComparison 
                                ? 'This alternative offers the fastest delivery with compatible specifications.'
                                : 'This alternative offers the best balance of cost savings and specification compatibility.'
                              }
                            </p>
                          </div>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* No Alternatives Found - Best Product Card */}
      {!data.hasAlternatives && (
        <Card className="p-6 border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-900/20">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-400 mb-2">
                Optimal Product Selection
              </h3>
              <p className="text-sm text-green-700 dark:text-green-200 mb-4">
                Scout AI has determined that <strong>{data.originalProduct.name}</strong> is already the best option
                available in our marketplace for your requirements.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-green-600 dark:text-green-400 font-medium">Price</span>
                  <p className="text-green-800 dark:text-green-200">
                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(data.originalProduct.price)}
                  </p>
                </div>
                <div>
                  <span className="text-green-600 dark:text-green-400 font-medium">Vendor</span>
                  <p className="text-green-800 dark:text-green-200">{data.originalProduct.vendor}</p>
                </div>
                <div>
                  <span className="text-green-600 dark:text-green-400 font-medium">SKU</span>
                  <p className="text-green-800 dark:text-green-200">{data.originalProduct.sku}</p>
                </div>
                <div>
                  <span className="text-green-600 dark:text-green-400 font-medium">Availability</span>
                  <p className="text-green-800 dark:text-green-200">{data.originalProduct.availability}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Scout Alternatives - Display as Product Cards */}
      {data.hasAlternatives && filteredAlternatives.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              {data.foundBetterProduct ? (
                <>
                  <TrendingDown className={`h-5 w-5 ${isShippingComparison ? 'text-blue-600' : 'text-green-600'}`} />
                  {isShippingComparison ? 'Other Shipping Options' : 'Other Alternatives'} ({filteredAlternatives.length})
                </>
              ) : (
                <>
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Additional Options ({filteredAlternatives.length})
                </>
              )}
            </h3>
            {data.foundBetterProduct && (
              <Badge variant="default" className={`${
                isShippingComparison 
                  ? 'bg-blue-100 text-blue-800 border-blue-200' 
                  : 'bg-green-100 text-green-800 border-green-200'
              }`}>
                {isShippingComparison ? 'More Shipping Options' : 'More Savings Available'}
              </Badge>
            )}
          </div>
          
          {/* Alternative Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAlternatives.map((alternative, index) => {
              const productData = convertAlternativeToProduct(alternative)
              const shippingAdvantage = getShippingAdvantage(alternative, data.originalProduct.shippingDays)
              
              return (
                <div key={alternative.sku} className="relative">
                  {/* Product Card */}
                  <ProductCard
                    {...productData}
                    onAddToPO={handleAddToPO}
                  />
                  
                  {/* Badge Overlay - Shipping or Savings */}
                  {(isShippingComparison && shippingAdvantage && shippingAdvantage > 0) ? (
                    <div className="absolute top-2 right-2 z-10">
                      <Badge className="bg-blue-500 text-white shadow-lg">
                        Ships {shippingAdvantage} day{shippingAdvantage > 1 ? 's' : ''} faster
                      </Badge>
                    </div>
                  ) : (
                    alternative.price < data.originalProduct.price && (
                      <div className="absolute top-2 right-2 z-10">
                        <Badge className="bg-green-500 text-white shadow-lg">
                          Save {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((data.originalProduct.price) - (alternative.price))}
                        </Badge>
                      </div>
                    )
                  )}
                  
                  {/* Comparison Details Card */}
                  <AlternativeDetailsCard 
                    alternative={alternative}
                    originalPrice={data.originalProduct.price / 100}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}



      {/* Insights and Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Insights */}
        <Card className="p-4 bg-yellow-50/50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-yellow-600" />
            {isShippingComparison ? "🚚 Shipping Insights" : "Key Insights"}
          </h4>
          <ul className="space-y-2">
            {(isShippingComparison ? data.shippingInsights : data.insights)?.map((insight, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-muted-foreground">{insight}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Recommendations */}
        <Card className="p-4 bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            {isShippingComparison ? "⚡ Shipping Recommendations" : "Recommendations"}
          </h4>
          <ul className="space-y-2">
            {(isShippingComparison ? data.shippingRecommendations : data.recommendations)?.map((recommendation, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-muted-foreground">{recommendation}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>


    </div>
  )
}

// Alternative Details Card Component for comparison info
function AlternativeDetailsCard({ 
  alternative, 
  originalPrice 
}: { 
  alternative: Alternative
  originalPrice: number
}) {
  const [showDetails, setShowDetails] = useState(false)
  const [showSpecsComparison, setShowSpecsComparison] = useState(false)
  const savings = originalPrice - alternative.price
  const savingsPercent = ((savings / originalPrice) * 100).toFixed(1)

  const hasComparisonData = alternative.comparison || 
                           alternative.advantages?.length > 0 || 
                           alternative.disadvantages?.length > 0 ||
                           alternative.specificationsComparison

  if (!hasComparisonData) return null

  return (
    <Card className="mt-3 p-4">
      <div className="space-y-3">
        {/* Header with comparison summary */}
        <div className="flex items-center justify-between">
          <h5 className="font-medium text-sm">Comparison Details</h5>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
            className="h-7 px-2 text-xs"
          >
            {showDetails ? 'Hide' : 'Show'} Details
          </Button>
        </div>

        {/* Always show comparison summary if available */}
        {alternative.comparison && (
          <p className="text-sm text-muted-foreground">{alternative.comparison}</p>
        )}

        {/* Expandable details */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden space-y-3"
            >
              {/* Advantages and Disadvantages */}
              {(alternative.advantages?.length > 0 || alternative.disadvantages?.length > 0) && (
                <div className="grid md:grid-cols-2 gap-3">
                  {alternative.advantages?.length > 0 && (
                    <div>
                      <h6 className="font-medium text-green-700 dark:text-green-400 mb-2 flex items-center gap-1 text-sm">
                        <CheckCircle className="h-3 w-3" />
                        Advantages
                      </h6>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {alternative.advantages.map((advantage, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <Check className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                            {advantage}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {alternative.disadvantages?.length > 0 && (
                    <div>
                      <h6 className="font-medium text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-1 text-sm">
                        <AlertTriangle className="h-3 w-3" />
                        Considerations
                      </h6>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {alternative.disadvantages.map((disadvantage, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <AlertTriangle className="h-3 w-3 text-orange-600 mt-0.5 flex-shrink-0" />
                            {disadvantage}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Specifications Comparison */}
              {alternative.specificationsComparison && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h6 className="font-medium flex items-center gap-2 text-sm">
                      <Wrench className="h-3 w-3" />
                      Specifications Comparison
                    </h6>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSpecsComparison(!showSpecsComparison)}
                      className="h-6 px-2 text-xs"
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      {showSpecsComparison ? 'Hide' : 'Show'}
                    </Button>
                  </div>
                  
                  <AnimatePresence>
                    {showSpecsComparison && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <Card className="p-3 bg-muted/30 border-muted">
                          <div className="text-xs text-muted-foreground whitespace-pre-line">
                            {alternative.specificationsComparison}
                          </div>
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
} 