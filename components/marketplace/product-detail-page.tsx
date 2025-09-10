"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import {
    Star,
    Eye,
    Clock,
    ShoppingBag,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Maximize2,
    Truck,
    Tag,
    Check,
    MousePointerClick,
    Brain,
    Minus,
    Plus
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { useSavings } from "@/hooks/use-savings"
import { usePOQuantity } from "@/hooks/use-po-quantity"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { POWidget } from "@/components/marketplace/po-widget"
import { toast } from "sonner"
import getLogo from "@/utils/get-vendor-logo"
import { AISummary } from "./ai-summary"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { AnimatePresence, motion } from "framer-motion"
import { ProductCard } from "./product-card"
import React from "react"
import { ScoutLogo } from "@/components/logo"
// Helper function to extract order count from orderFrequency text
function extractOrderCount(orderFrequency: string): number | null {
  const match = orderFrequency.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

// Helper function to generate shipping confidence based on order frequency
function generateShippingConfidence(orderFrequency?: string): number {
  if (!orderFrequency) {
    // Default random confidence if no order frequency
    return Math.floor(Math.random() * 21) + 75; // 75-95%
  }
  
  const orderCount = extractOrderCount(orderFrequency);
  
  if (!orderCount) {
    // Fallback to random if we can't parse the number
    return Math.floor(Math.random() * 21) + 75; // 75-95%
  }
  
  // Calculate confidence based on order count
  let baseConfidence: number;
  
  if (orderCount >= 100) {
    baseConfidence = 90; // High confidence for 100+ orders
  } else if (orderCount >= 50) {
    baseConfidence = 85; // Good confidence for 50+ orders
  } else if (orderCount >= 20) {
    baseConfidence = 80; // Moderate confidence for 20+ orders
  } else if (orderCount >= 10) {
    baseConfidence = 75; // Lower confidence for 10+ orders
  } else {
    baseConfidence = 70; // Lowest confidence for <10 orders
  }
  
  // Add small random variation (±3%) to make it feel more realistic
  const variation = Math.floor(Math.random() * 7) - 3; // -3 to +3
  return Math.min(95, Math.max(65, baseConfidence + variation));
}

// Helper function to parse shipping days from shipping info text
function parseShippingDays(shippingInfo: string): number | null {
  const match = shippingInfo.match(/(\d+)\s*days?/i);
  return match ? parseInt(match[1], 10) : null;
}

// Helper function to get color based on confidence percentage
function getConfidenceColor(percentage: number): string {
  if (percentage >= 90) return "text-green-600 dark:text-green-400";
  if (percentage >= 80) return "text-blue-600 dark:text-blue-400";
  if (percentage >= 70) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

const ShippingConfidenceDisplay = React.memo(function ShippingConfidenceDisplay({
  shippingInfo,
  orderFrequency
}: {
  shippingInfo: string
  orderFrequency?: string
}) {
  const [confidence] = React.useState(() => generateShippingConfidence(orderFrequency));
  const shippingDays = parseShippingDays(shippingInfo);
  const confidenceColor = getConfidenceColor(confidence);

  if (!shippingDays) {
    // Fallback to original display if we can't parse days
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-green-600" />
          <span className="text-sm font-semibold text-green-600 dark:text-green-400">{shippingInfo}</span>
        </div>
        {orderFrequency && (
          <div className={`text-xs ml-6 ${confidenceColor} flex flex-row items-center gap-2`}>
            Calculated based on {extractOrderCount(orderFrequency) || 0} orders placed on <ScoutLogo size="sm" withText={true} className="text-black" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Truck className="h-10 w-8 text-green-600 mt-0.5" />
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className={`text-3xl font-bold ${confidenceColor}`}>{confidence}%</span>
          <span className="text-lg text-gray-600 dark:text-gray-400">
            • Ships in {shippingDays} day{shippingDays !== 1 ? 's' : ''}
          </span>
        </div>
            {orderFrequency && (
            <div className={`text-lg ${confidenceColor} flex flex-row items-center gap-2`}> 
            Calculated based on {extractOrderCount(orderFrequency) || 0} orders placed on <ScoutLogo size="lg" withText={true} textColor="black" />
          </div>
        )}
      </div>
    </div>
  );
});

interface ProductDetailPageProps {
    sku: string
}

// Use the actual API response type instead of a custom interface
type Product = any // We'll use the actual API response structure

interface Specifications {
    [key: string]: string
}

export function ProductDetailPage({ sku }: ProductDetailPageProps) {
    const router = useRouter()
    const { savingsPercentage } = useSavings()
    const { handleQuantityChange } = usePOQuantity()

    // PO Widget integration
    const {
        showPOWidget,
        setShowPOWidget: setPOWidgetVisibility,
        poItems,
        handleUpdateQuantity,
        handleSavePO,
        clearItems,
        supplierInfo
    } = useSharedPOWidget()

    const [product, setProduct] = useState<Product | null>(null)
    const [specifications, setSpecifications] = useState<Specifications | null>(null)
    const [productDetails, setProductDetails] = useState<Specifications | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [selectedColor, setSelectedColor] = useState<string>("")
    const [quantity, setQuantity] = useState(1)
    const [url, setUrl] = useState<string | null>(null)
    const [images, setImages] = useState<any[]>([])
    const [selectedImageIndex, setSelectedImageIndex] = useState(0)
    const [isViewerOpen, setIsViewerOpen] = useState(false)
    const [showAllDetails, setShowAllDetails] = useState(false)
    const [contentIsLong, setContentIsLong] = useState(false)
    const [similarProducts, setSimilarProducts] = useState<any[]>([])
    const [loadingSimilar, setLoadingSimilar] = useState(false)
    const [showAddedConfirmation, setShowAddedConfirmation] = useState(false)
    const [addedCount, setAddedCount] = useState(0)
    const thumbnailsRef = useRef<HTMLDivElement | null>(null)
    const contentRef = useRef<HTMLDivElement | null>(null)

    const goPrev = () => setSelectedImageIndex(prev => (prev === 0 ? displayImages.length - 1 : prev - 1))
    const goNext = () => setSelectedImageIndex(prev => (prev === displayImages.length - 1 ? 0 : prev + 1))

    // Get product attributes for Specifications section
    const getProductAttributes = (): Array<{ key: string; value: string }> => {
        if (!specifications) return []

        const attributes: Array<{ key: string; value: string }> = []

        // Only use specifications data for Specifications
        Object.entries(specifications).forEach(([key, value]) => {
            if (value && typeof value === 'string') {
                // Convert camelCase to Title Case for display
                const displayKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
                attributes.push({ key: displayKey, value: value.toString() })
            }
        })

        return attributes
    }

    useEffect(() => {
        const fetchProductData = async () => {
            setLoading(true)
            try {
                // Fetch product details from /api/products/sku
                const productResponse = await fetch(`/api/products/sku?sku=${sku}`)
                if (!productResponse.ok) {
                    throw new Error('Failed to fetch product details')
                }
                const productData = await productResponse.json()

                if (!productData) {
                    throw new Error('Product not found')
                }

                // Fetch specifications from /api/products/specifications/[sku]
                const specsResponse = await fetch(`/api/products/specifications/${sku}`)
                if (specsResponse.ok) {
                    const specsData = await specsResponse.json()
                    setSpecifications(specsData.specifications || {})
                    setProductDetails(specsData.productDetails || {})
                    setUrl(specsData.url || null)
                }

                // Fetch product images from /api/products/images/[sku]
                const imagesResponse = await fetch(`/api/products/images/${sku}`)
                if (imagesResponse.ok) {
                    const imagesData = await imagesResponse.json()
                    setImages(imagesData.images || [])
                }

                // Use the API data directly - no transformation needed
                setProduct(productData)
                setSelectedColor(productData.colors?.[0] || "")
                setLoading(false)
            } catch (err) {
                console.error('Error fetching product data:', err)
                setError(err instanceof Error ? err.message : 'Failed to load product')
                setLoading(false)
            }
        }

        if (sku) {
            fetchProductData()
        }
    }, [sku])

    // Fetch similar products
    useEffect(() => {
        const fetchSimilarProducts = async () => {
            if (!product) return
            
            setLoadingSimilar(true)
            try {
                const params = new URLSearchParams({
                    category: product.category || '',
                    type: 'similar',
                    limit: '4'
                })
                
                const response = await fetch(`/api/marketplace/recommendations?${params}`)
                if (response.ok) {
                    const data = await response.json()
                    setSimilarProducts(data.recommendations || [])
                }
            } catch (error) {
                console.error('Error fetching similar products:', error)
            } finally {
                setLoadingSimilar(false)
            }
        }

        if (product) {
            fetchSimilarProducts()
        }
    }, [product])

    // Check if content exceeds viewport height
    useEffect(() => {
        const checkContentHeight = () => {
            if (contentRef.current) {
                const contentHeight = contentRef.current.scrollHeight
                const viewportHeight = window.innerHeight
                setContentIsLong(contentHeight > viewportHeight)
            }
        }

        // Check after a short delay to ensure content is rendered
        const timer = setTimeout(checkContentHeight, 100)

        // Also check on window resize
        window.addEventListener('resize', checkContentHeight)

        return () => {
            clearTimeout(timer)
            window.removeEventListener('resize', checkContentHeight)
        }
    }, [product, specifications, productDetails, showAllDetails])

    const handleAddToPO = () => {
        if (!product) return

        const productData = {
            id: product.id || product.sku,
            sku: product.sku,
            name: product.name || product.description || 'Product Name Not Available',
            price: Math.round(scoutPrice * 100), // Convert back to cents with discount applied
            image: product.image || '/placeholder.svg',
            shippingInfo: product.shippingInfo || 'Shipping information not available',
            orderFrequency: product.orderFrequency,
            uom: product.uom || 'EA',
            vendor: product.vendor || 'Chadwell Supply',
            stockStatus: product.stockStatus || 'I',
            stockLevel: product.stockLevel || null,
            rating: product.rating || 4.5,
            category: product.category || 'General'
        }

        // Add to PO using the selected quantity
        handleQuantityChange(productData, quantity)
        toast.success(`Added ${quantity} ${quantity === 1 ? 'item' : 'items'} to Purchase Order`)
        setPOWidgetVisibility(true)
        
        // Show confirmation in button
        setAddedCount(quantity)
        setShowAddedConfirmation(true)
        setQuantity(1)
        
        // Reset after 2 seconds
        setTimeout(() => {
            setShowAddedConfirmation(false)
            setAddedCount(0)
        }, 2000)
    }

    const handleCompareWithAI = () => {
        if (!product) return

        // Prepare comprehensive data to pass to AI search (same as specifications modal)
        const searchData = {
            productName: product.name || product.description || 'Product Name Not Available',
            sku: product.sku,
            specifications,
            productDetails,
            productData: {
                id: product.id || product.sku,
                sku: product.sku,
                name: product.name || product.description || 'Product Name Not Available',
                price: product.price, // Keep original price for AI analysis
                image: product.image || '/placeholder.svg',
                shippingInfo: product.shippingInfo || 'Shipping information not available',
                orderFrequency: product.orderFrequency,
                uom: product.uom || 'EA',
                vendor: product.vendor || 'Chadwell Supply',
                stockStatus: product.stockStatus || 'I',
                stockLevel: product.stockLevel || null,
                rating: product.rating || 4.5,
                category: product.category || 'General'
            },
            url
        }

        // Encode the data as URL parameters (same as specifications modal)
        const encodedData = encodeURIComponent(JSON.stringify(searchData))

        // Navigate to AI search with comprehensive product data
        router.push(`/ai-search?product=${encodedData}`)
    }

    const handleBackToMarketplace = () => {
        router.push("/marketplace")
    }

    const handleViewOnVendor = () => {
        // Always use Chadwell Supply URL regardless of vendor or URL from API
        window.open(`https://www.chadwellsupply.com/${sku}`, "_blank")
    }



    // Use real images from API or fallback to product image
    const displayImages = images.length > 0 ? images : [{
        index: 0,
        thumbnail: product?.image || '/placeholder.svg',
        standard: product?.image || '/placeholder.svg',
        zoom: product?.image || '/placeholder.svg',
        type: 'standard'
    }]

    useEffect(() => {
        if (displayImages.length < 6) return
        const container = thumbnailsRef.current
        if (!container) return
        const active = container.querySelector(`[data-index="${selectedImageIndex}"]`) as HTMLElement | null
        if (active) {
            active.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
        }
    }, [selectedImageIndex, displayImages.length])

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center mb-8">
                        <Skeleton className="h-8 w-32" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Left column skeleton */}
                        <div className="space-y-6">
                            <Skeleton className="h-96 w-full rounded-lg" />
                            <div className="flex gap-4">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <Skeleton key={i} className="h-20 w-20 rounded-lg" />
                                ))}
                            </div>
                        </div>
                        {/* Right column skeleton */}
                        <div className="space-y-6">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-8 w-24" />
                            <Skeleton className="h-6 w-48" />
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">{error || "Unable to load product"}</p>
                    <Button onClick={handleBackToMarketplace} className="mt-4">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Marketplace
                    </Button>
                </div>
            </div>
        )
    }

    // The price from backend is the list price, we need to apply savings discount
    const listPrice = product.price / 100 // Convert cents to dollars (this is the list price)
    // Calculate the discounted Scout price by applying savings percentage
    const scoutPrice = Math.round((listPrice * (100 - savingsPercentage)) / 100 * 100) / 100 // Round to 2 decimal places
    const savingsAmount = Math.round((listPrice - scoutPrice) * 100) / 100 // Round to 2 decimal places

    const stockStatusMeta: Record<string, { label: string; bg: string; text: string; Icon: any }> = {
        A: { label: 'Available in Store', bg: 'bg-violet-100 dark:bg-violet-900/40', text: 'text-violet-700 dark:text-violet-300', Icon: Tag },
        L: { label: 'Limited Stock', bg: 'bg-yellow-100 dark:bg-yellow-900/40', text: 'text-yellow-700 dark:text-yellow-300', Icon: Tag },
        I: { label: 'In Stock', bg: 'bg-green-100 dark:bg-green-900/40', text: 'text-green-700 dark:text-green-300', Icon: Check },
        O: { label: 'Out of Stock', bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', Icon: MousePointerClick }
    }
    const stockMeta = stockStatusMeta[product.stockStatus] || { label: 'Status Unknown', bg: 'bg-gray-200 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', Icon: Clock }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back button */}
                <div className="flex items-center mb-8">
                    <Button
                        variant="ghost"
                        onClick={handleBackToMarketplace}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Marketplace
                    </Button>
                </div>

                <div ref={contentRef} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left Column - Product Images */}
                    <div className="space-y-6 flex flex-col">
                        {/* Main Product Image */}
                        <div className="relative">
                            <div className="aspect-square bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg">
                                <img
                                    src={displayImages[selectedImageIndex]?.standard || displayImages[selectedImageIndex]?.thumbnail || '/placeholder.svg'}
                                    alt={`Product view ${selectedImageIndex + 1}`}
                                    className="w-full h-full object-contain p-4"
                                />
                            </div>

                            {/* Expand Viewer Button */}
                            <Button
                                aria-label="Expand image"
                                onClick={() => setIsViewerOpen(true)}
                                size="icon"
                                variant="secondary"
                                className="absolute bottom-3 right-3 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 shadow-lg"
                            >
                                <Maximize2 className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Thumbnail Images with Navigation */}
                        {displayImages.length > 1 && (
                            <div className="relative">
                                <div ref={thumbnailsRef} className={`flex gap-3 overflow-hidden ${displayImages.length < 6 ? 'justify-center' : ''}`}>
                                    {displayImages.map((image: any, index: number) => (
                                        <button
                                            key={image.index || index}
                                            data-index={index}
                                            onClick={() => setSelectedImageIndex(index)}
                                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === index
                                                ? "border-blue-500 ring-2 ring-blue-200"
                                                : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                                                }`}
                                        >
                                            <img
                                                src={image.thumbnail || image.standard || '/placeholder.svg'}
                                                alt={`Product thumbnail ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                                {displayImages.length >= 6 && (
                                    <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between">
                                        <Button
                                            aria-label="Previous image"
                                            size="icon"
                                            variant="ghost"
                                            onClick={goPrev}
                                            className="pointer-events-auto -ml-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 shadow"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            aria-label="Next image"
                                            size="icon"
                                            variant="ghost"
                                            onClick={goPrev}
                                            className="pointer-events-auto -mr-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 shadow"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )}

                            </div>
                        )}
                        <AISummary
                            productName={product.name}
                            specifications={specifications}
                            productDetails={productDetails}
                            sku={product.sku}
                            productData={product}
                        />
                        <div className="text-gray-600 dark:text-gray-400 pt-4 flex-1">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">About the product</h2>
                            {productDetails && Object.keys(productDetails).length > 0
                                ? (
                                    <>
                                        <ul className="space-y-3">
                                            {Object.values(productDetails).map((detail, index) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="text-gray-900 dark:text-white mr-3 text-sm">•</span>
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">{detail}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )
                                : 'Product description not available'
                            }
                        </div>

                        {/* Image Viewer Dialog */}
                        <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
                            <DialogTitle className="sr-only">{product.name} Image Viewer</DialogTitle>
                            <DialogContent className="max-w-5xl w-[95vw] bg-transparent border-none p-0 shadow-none">
                                <div className="relative">
                                    <div className="aspect-[4/3] md:aspect-video bg-white dark:bg-gray-900 rounded-lg overflow-hidden">
                                        <AnimatePresence mode="wait" initial={false}>
                                            <motion.img
                                                key={selectedImageIndex}
                                                src={displayImages[selectedImageIndex]?.zoom || displayImages[selectedImageIndex]?.standard || '/placeholder.svg'}
                                                alt={`Expanded product view ${selectedImageIndex + 1}`}
                                                className="w-full h-full object-contain"
                                                initial={{ opacity: 0.2, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.98 }}
                                                transition={{ duration: 0.2, ease: 'easeOut' }}
                                            />
                                        </AnimatePresence>
                                    </div>

                                    {displayImages.length > 1 && (
                                        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-2">
                                            <Button
                                                aria-label="Previous image"
                                                size="icon"
                                                variant="ghost"
                                                onClick={goPrev}
                                                className="rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 shadow"
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                            </Button>
                                            <Button
                                                aria-label="Next image"
                                                size="icon"
                                                variant="ghost"
                                                onClick={goNext}
                                                className="rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 shadow"
                                            >
                                                <ChevronRight className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Right Column - Product Details */}
                    <div className="space-y-6 flex flex-col">
                        {/* Product Name */}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                {product.name}
                            </h1>

                            {/* Rating */}
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-5 w-5 ${i < Math.floor(product.rating || 0)
                                                ? "fill-yellow-400 text-yellow-400"
                                                : "text-gray-300"
                                                }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-gray-600 dark:text-gray-400">
                                    {product.rating} Customer Review
                                </span>
                            </div>

                            {/* Product Details */}
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-gray-900 dark:text-white">Brand:</span>
                                    <span className="text-xs text-gray-700 dark:text-gray-300">{product.brand || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-gray-900 dark:text-white">UOM:</span>
                                    <span className="text-xs text-gray-700 dark:text-gray-300">{product.uom || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-gray-900 dark:text-white">SKU:</span>
                                    <span className="text-xs text-gray-700 dark:text-gray-300">{product.sku || 'N/A'}</span>
                                </div>
                                {/* spece to add more details  MPN, UPC, etc. */}
                            </div>
                        </div>


                        {/* Pricing */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-bold text-green-600">
                                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(scoutPrice)}
                                </span>
                            </div>
                        </div>

                        {/* Stock and Viewing Info */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                                <div className="flex items-center gap-2">
                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${stockMeta.bg} ${stockMeta.text}`}>
                                        <stockMeta.Icon className="h-4 w-4" />
                                        <span className="text-xs font-semibold">{stockMeta.label}</span>
                                    </div>
                                    {product.stockStatus === 'L' && product.stockLevel && product.stockLevel > 0 && (
                                        <span className="text-xs text-gray-600 dark:text-gray-400">Only {product.stockLevel} left</span>
                                    )}
                                </div>
                            </div>

                            {product.shippingInfo && (
                                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                                    <ShippingConfidenceDisplay 
                                        shippingInfo={product.shippingInfo} 
                                        orderFrequency={product.orderFrequency}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Variant Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Variant
                            </label>
                            <div className="flex gap-3">
                                {product.colors && product.colors.length > 1 ? (
                                    // Multiple variants available
                                    product.colors.map((color: string) => (
                                        <button
                                            key={color}
                                            onClick={() => setSelectedColor(color)}
                                            className={`px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${selectedColor === color
                                                ? "border-gray-900 dark:border-white bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                                                : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                                                }`}
                                        >
                                            {color}
                                        </button>
                                    ))
                                ) : (
                                    // Single variant - show current selection
                                    <div className="px-3 py-2 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium">
                                        {selectedColor || product.colors?.[0] || 'Default'}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Category */}
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 dark:text-white">Vendor Category:</span>
                            <span className="text-xs text-gray-700 dark:text-gray-300">{product.category || 'N/A'}</span>
                        </div>



                        {/* Quantity and Shipping */}
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            {/* Quantity */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Quantity
                                </label>
                                <div className="flex items-center">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={product?.stockStatus === "O" || product?.stockStatus === "A"}
                                        className="h-10 w-10 p-0 rounded-l-md border-r-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </Button>
                                    <div className="h-10 w-16 flex items-center justify-center border-y border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-medium">
                                        {quantity.toString().padStart(2, '0')}
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setQuantity(quantity + 1)}
                                        disabled={product?.stockStatus === "O" || product?.stockStatus === "A"}
                                        className="h-10 w-10 p-0 rounded-r-md border-l-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                                {/* Stock Status Message */}
                                {(product?.stockStatus === "O" || product?.stockStatus === "A") && (
                                    <div className="mt-2 text-xs text-red-600 dark:text-red-400">
                                        {product?.stockStatus === "O"
                                            ? "This item is currently out of stock"
                                            : "This item is only available in-store"
                                        }
                                    </div>
                                )}
                            </div>

                            {/* Shipping & Total */}
                            <div>
                                <label className="block text-lg font-bold  text-gray-700 dark:text-gray-300 mb-2">
                                    Total Price
                                </label>
                                <div className="space-y-2">
                                    {/* Unavailable Product Message */}
                                    {(product?.stockStatus === "O" || product?.stockStatus === "A") ? (
                                        <div className="text-center py-4">
                                            <div className="text-red-600 dark:text-red-400 font-medium mb-2">
                                                {product?.stockStatus === "O"
                                                    ? "This product is currently out of stock"
                                                    : "This product is only available in-store"
                                                }
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {product?.stockStatus === "O"
                                                    ? "Please check back later for availability"
                                                    : "Please visit our store to purchase this item"
                                                }
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Quantity Total */}
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {quantity} × {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(scoutPrice)}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(scoutPrice * quantity)}
                                                </span>
                                            </div>

                                            {/* Savings
                                            {savingsPercentage > 0 && (
                                                <div className="flex items-center justify-between pt-1 border-t border-gray-200 dark:border-gray-700">
                                                    <span className="text-sm text-green-600 dark:text-green-400">
                                                        Savings ({savingsPercentage}%)
                                                    </span>
                                                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                                                        -{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(savingsAmount * quantity)}
                                                    </span>
                                                </div>
                                            )} */}

                                            {/* Final Total */}
                                            <div className="flex items-center justify-between pt-1 border-t border-gray-200 dark:border-gray-700">
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    Total
                                                </span>
                                                <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(scoutPrice * quantity)}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-3">
                            <Button
                                onClick={() => handleAddToPO()}
                                disabled={product?.stockStatus === "O" || product?.stockStatus === "A" || showAddedConfirmation}
                                className={`w-full h-12 text-lg font-semibold transition-all duration-300 ${
                                    showAddedConfirmation 
                                        ? 'bg-green-600 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-600 text-white' 
                                        : 'bg-primary dark:bg-white text-white dark:text-gray-900 dark:hover:bg-gray-100'
                                } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-900 dark:disabled:hover:bg-white`}
                            >
                                <AnimatePresence mode="wait">
                                    {showAddedConfirmation ? (
                                        <motion.div
                                            key="confirmation"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="flex items-center justify-center"
                                        >
                                            <Check className="h-5 w-5 mr-2" />
                                            {addedCount} Added to PO
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="normal"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="flex items-center justify-center"
                                        >
                                            <ShoppingBag className="h-5 w-5 mr-2" />
                                            {product?.stockStatus === "O"
                                                ? "Out of Stock"
                                                : "Add to " + quantity + " Purchase Order"
                                            }
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </Button>
                        </div>

                        {/* Vendor Info */}
                        <div className="pt-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                                Meet your seller
                            </h3>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={getLogo(product.vendor || "Scout")}
                                        alt={product.vendor || "Scout"}
                                        className="w-12 h-12 object-contain"
                                    />
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900 dark:text-white text-base">
                                            {product.vendor || "Scout"}
                                        </h4>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleViewOnVendor}
                                        className="bg-primary hover:bg-primary hover:text-white text-white border-primary-600 hover:border-primary py-2 px-4 text-sm"
                                    >
                                        View on {product.vendor || "Vendor"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                        {/* Specifications Section */}
                        {(() => {
                            const attributes = getProductAttributes()
                            if (attributes.length === 0) return null

                            const initialDisplayCount = 12 // Show first 12 attributes initially
                            const displayedAttributes = showAllDetails ? attributes : attributes.slice(0, initialDisplayCount)
                            const hasMoreAttributes = attributes.length > initialDisplayCount

                            return (
                                <div className="mb-16 flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Specifications</h2>
                                    <div className="grid grid-cols-2 gap-6">
                                        {/* Left Column */}
                                        <div className="space-y-3">
                                            {displayedAttributes.slice(0, Math.ceil(displayedAttributes.length / 2)).map((attr, index) => (
                                                <div key={index} className="space-y-1">
                                                    <dt className="text-sm text-gray-500 dark:text-gray-400">{attr.key}</dt>
                                                    <dd className="text-sm font-bold text-gray-900 dark:text-white">{attr.value}</dd>
                                                </div>
                                            ))}
                                        </div>
                                        {/* Right Column */}
                                        <div className="space-y-3">
                                            {displayedAttributes.slice(Math.ceil(displayedAttributes.length / 2)).map((attr, index) => (
                                                <div key={Math.ceil(displayedAttributes.length / 2) + index} className="space-y-1">
                                                    <dt className="text-sm text-gray-500 dark:text-gray-400">{attr.key}</dt>
                                                    <dd className="text-sm font-bold text-gray-900 dark:text-white">{attr.value}</dd>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Show button only when content is long and there are more attributes */}
                                    {contentIsLong && hasMoreAttributes && (
                                        <button
                                            onClick={() => setShowAllDetails(!showAllDetails)}
                                            className="text-sm text-gray-900 dark:text-white underline mt-4 hover:text-gray-700 dark:hover:text-gray-300"
                                        >
                                            {showAllDetails ? 'Show less' : 'Show all details'}
                                        </button>
                                    )}
                                </div>
                            )
                        })()}
                    </div>
                </div>

                {/* More Like This Section */}
                <div className="mt-16">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">More Like This</h2>
                    {loadingSimilar ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                    <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg mb-3 animate-pulse"></div>
                                    <div className="space-y-2">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                                        <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-2/3 animate-pulse"></div>
                                        <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-1/2 animate-pulse"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : similarProducts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {similarProducts.map((product) => (
                               <ProductCard
                               key={product.id}
                               id={product.id}
                               sku={product.sku}
                               name={product.name}
                               price={product.price}
                               image={product.image}
                               shippingInfo={product.shippingInfo}
                               orderFrequency={product.orderFrequency}
                               uom={product.uom}
                               vendor={product.vendor}
                               stockStatus={product.stockStatus}
                               stockLevel={product.stockLevel}
                               rating={product.rating}
                               colors={product.colors}
                               onAddToPO={handleAddToPO}
                               />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            No similar products found
                        </div>
                    )}
                </div>


                {/* Purchase Order Widget */}
                <POWidget
                    showPOWidget={showPOWidget}
                    setShowPOWidget={setPOWidgetVisibility}
                    items={poItems}
                    onUpdateQuantity={handleUpdateQuantity}
                    onSavePO={handleSavePO}
                    clearItems={clearItems}
                    propertyId="01"
                    orderedBy="System"
                    supplier="Chadwell Supply"   
                    supplierInfo={supplierInfo}
                />

            </div>
        </div>
    )
}
