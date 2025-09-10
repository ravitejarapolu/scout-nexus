import { Badge } from "@/components/ui/badge"
import { CheckCircle, Star, Store, Tag, Target, Check, X } from "lucide-react"
import { Card } from "../ui/card"
import { useEffect, useState } from "react"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { Plus } from "lucide-react"
import Image from "next/image"
import getLogo from "@/utils/get-vendor-logo"
import { useAuth } from "@/hooks/use-auth"

interface BetterAlternativeCardProps {
    alternative: {
        name: string
        sku: string
        vendor: string
        price: number
        uom: string
        availability: "In Stock" | "Limited Stock" | "Out of Stock" | "Special Order"
        shippingInfo?: string
        shippingDays?: number
    }
    originalPrice: number
    originalShippingDays?: number
    isShippingComparison?: boolean
    reasonForBestAlternative?: {
        matches: string[]
        does_not_match: string[]
    }
}

interface ProductDetails {
    id: string
    sku: string
    name: string
    price: number
    image: string | null
    shippingInfo: string | null
    vendor: string | null
    stockStatus: string | null
    stockLevel: number | null
    rating: number | null
    uom: string
    category?: string
}

async function getProductBySku(sku: string) {
    const product = await fetch(`${window.location.origin}/api/products/sku?sku=${sku}`)
    return product.json() as Promise<ProductDetails>
}

export function BetterAlternativeCard({
    alternative,
    originalPrice,
    originalShippingDays,
    isShippingComparison = false,
    reasonForBestAlternative
}: BetterAlternativeCardProps) {
    const [product, setProduct] = useState<ProductDetails | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isAdded, setIsAdded] = useState(false)
    const { handleAddToPO } = useSharedPOWidget()
    const { isPublicViewActive } = useAuth()

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setIsLoading(true)
                const fetchedProduct = await getProductBySku(alternative.sku)
                setProduct(fetchedProduct)
            } catch (error) {
                console.error("Error fetching alternative:", error)
                // Provide fallback data
                setProduct({
                    id: alternative.sku,
                    sku: alternative.sku,
                    name: alternative.name,
                    price: alternative.price / 100, // price is in cents
                    image: "/placeholder.jpg",
                    shippingInfo: "Standard shipping",
                    vendor: alternative.vendor,
                    stockStatus: alternative.availability === "In Stock" ? "I" :
                        alternative.availability === "Limited Stock" ? "L" :
                            alternative.availability === "Out of Stock" ? "O" : "A",
                    uom: alternative.uom,
                    stockLevel: null,
                    rating: null,
                    category: "General"
                })
            } finally {
                setIsLoading(false)
            }
        }
        fetchProduct()
    }, [alternative.sku])

    const savings = originalPrice - alternative.price
    const savingsPercent = ((savings / originalPrice) * 100).toFixed(1)

    // Calculate shipping advantage for shipping comparisons
    const shippingAdvantage = isShippingComparison && originalShippingDays && alternative.shippingDays
        ? originalShippingDays - alternative.shippingDays
        : null

    const handleAddToOrder = () => {
        if (!product) return

        const productData = {
            id: product.id,
            sku: product.sku,
            name: product.name,
            price: product.price, // price is in cents
            image: product.image || "/placeholder.jpg",
            shippingInfo: product.shippingInfo || "Standard shipping",
            orderFrequency: undefined,
            uom: product.uom,
            vendor: product.vendor || alternative.vendor,
            stockStatus: product.stockStatus || "I",
            stockLevel: product.stockLevel,
            rating: product.rating || undefined,
            category: product.category || "General"
        }

        handleAddToPO(productData)
        setIsAdded(true)
        setTimeout(() => setIsAdded(false), 2000)
    }

    // Generate star rating display
    const renderStars = (rating: number) => {
        const stars = []
        const fullStars = Math.floor(rating)
        const hasHalfStar = rating % 1 >= 0.5

        for (let i = 0; i < fullStars; i++) {
            stars.push(<Star key={`full-${i}`} className="h-3 w-3 fill-yellow-400 text-yellow-400" />)
        }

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

        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<Star key={`empty-${i}`} className="h-3 w-3 text-gray-300" />)
        }

        return stars
    }

    const buttonText = isPublicViewActive ? "Add to Cart" : "Add to PO"
    const addedText = isPublicViewActive ? "Added" : "Added"

    if (isLoading) {
        return (
            <div className="w-full h-full flex flex-col">
                <div className="flex items-center justify-center gap-2 mb-3">
                    <div className="h-5 w-5 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                    <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                </div>
                <Card className="p-4 border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10 flex-1 flex flex-col">
                    <div className="animate-pulse space-y-3 flex-1 flex flex-col">
                        <div className="aspect-[4/3] bg-gray-200 dark:bg-gray-800 rounded-lg" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-2/3" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
                        </div>
                        <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded mt-auto" />
                    </div>
                </Card>
            </div>
        )
    }

    if (!product) {
        return <div className="text-sm text-muted-foreground text-center">Unable to load product details</div>
    }

    const stockStatusText = alternative.availability
    let stockStatusColor = "text-green-600"

    if (alternative.availability === "Limited Stock") {
        stockStatusColor = "text-yellow-600"
    } else if (alternative.availability === "Out of Stock") {
        stockStatusColor = "text-red-600"
    }

    return (
        <div className="w-full h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-center gap-2 mb-3">
                <CheckCircle className={`h-5 w-5 ${isShippingComparison ? 'text-blue-600' : 'text-green-600'}`} />
                <span className={`text-sm font-semibold ${isShippingComparison ? 'text-blue-700 dark:text-blue-400' : 'text-green-700 dark:text-green-400'}`}>
                    {isShippingComparison ? '🚚 Fastest Delivery' : '🎯 Best Alternative'}
                </span>
                <Badge className={`text-xs ${isShippingComparison
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-green-100 text-green-800 border-green-300'
                    }`}>
                    {isShippingComparison && shippingAdvantage && shippingAdvantage > 0
                        ? `Ships ${shippingAdvantage} day${shippingAdvantage > 1 ? 's' : ''} faster`
                        : `Save ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(savings)} (${savingsPercent}%)`
                    }
                </Badge>
            </div>

            {/* Compact Product Card */}
            <motion.div
                className="flex-1 flex"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
            >
                <Card className={`relative overflow-hidden border-2 shadow-lg w-full flex flex-col ${isShippingComparison
                        ? 'border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50/80 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10'
                        : 'border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50/80 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10'
                    }`}>
                    {/* "Best Choice" Badge */}
                    <div className="absolute top-2 right-2 z-10">
                        <Badge className={`text-white shadow-lg text-xs px-2 py-1 ${isShippingComparison ? 'bg-blue-500' : 'bg-green-500'
                            }`}>
                            {isShippingComparison ? '⚡ Fastest' : '⭐ Best Choice'}
                        </Badge>
                    </div>

                    <div className="p-4 flex flex-col flex-1">
                        {/* Product Image */}
                        <div className="aspect-[4/3] rounded-lg bg-white dark:bg-slate-900 mb-3 overflow-hidden relative">
                            <Image
                                className="w-full h-full object-contain"
                                src={product.image || "/placeholder.jpg"}
                                alt={product.name}
                                fill
                                sizes="320px"
                            />
                        </div>

                        {/* Product Info */}
                        <div className="space-y-2 flex-1">
                            {/* Vendor */}
                            <div className="flex items-center justify-between">
                                                            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <img src={getLogo(alternative.vendor)} alt={alternative.vendor} className="w-3 h-3 object-contain" />
                                {alternative.vendor}
                            </span>
                                <div className="flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-xs text-green-600 font-medium">Live Price</span>
                                </div>
                            </div>

                            {/* Product Name */}
                            <h4 className="font-semibold text-sm line-clamp-2 leading-tight">
                                {product.name}
                            </h4>

                            {/* SKU */}
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                SKU: {product.sku}
                            </div>

                            {/* Rating */}
                            {product.rating && (
                                <div className="flex items-center gap-1">
                                    <div className="flex">{renderStars(product.rating)}</div>
                                    <span className="text-xs text-gray-500">({product.rating})</span>
                                </div>
                            )}

                            {/* Price Section */}
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className={`text-lg font-bold flex items-center gap-1 ${isShippingComparison ? 'text-blue-600 dark:text-blue-400' : 'text-green-600 dark:text-green-400'
                                        }`}>
                                        <Tag className="h-3 w-3" />
                                        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(alternative.price)}
                                    </span>
                                </div>

                                {/* Shipping info for shipping comparisons */}
                                {isShippingComparison && alternative.shippingDays && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                                            🚚 {alternative.shippingDays} day{alternative.shippingDays > 1 ? 's' : ''} delivery
                                        </span>
                                        {shippingAdvantage && shippingAdvantage > 0 && (
                                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                                                {shippingAdvantage} day{shippingAdvantage > 1 ? 's' : ''} faster
                                            </Badge>
                                        )}
                                    </div>
                                )}

                                {/* Cost comparison for cost-focused comparisons */}
                                {!isShippingComparison && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400 dark:text-gray-500 line-through text-sm">
                                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(originalPrice)}
                                        </span>
                                        <Badge className="bg-green-100 text-green-800 text-xs">
                                            -{savingsPercent}%
                                        </Badge>
                                    </div>
                                )}
                            </div>

                            {/* Stock Status */}
                            <div className={`flex items-center gap-1 text-xs ${stockStatusColor}`}>
                                <Store className="h-3 w-3" />
                                <span>{stockStatusText}</span>
                            </div>

                            {/* UOM */}
                            <div className="text-xs text-gray-500">
                                Unit: {alternative.uom}
                            </div>
                        </div>

                        {/* Add to PO Button */}
                        <div className="mt-4">
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                            >
                                <Button
                                    className={`w-full py-2 text-sm font-semibold transition-all duration-300 text-white relative overflow-hidden shadow-lg ${isShippingComparison
                                            ? 'bg-blue-600 hover:bg-blue-700'
                                            : 'bg-green-600 hover:bg-green-700'
                                        }`}
                                    onClick={handleAddToOrder}
                                    disabled={isAdded || alternative.availability === "Out of Stock"}
                                >
                                    <motion.div
                                        className="absolute inset-0 bg-green-800"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: isAdded ? 1 : 0, opacity: isAdded ? 1 : 0 }}
                                        transition={{ duration: 0.3 }}
                                    />
                                    <div className="relative z-10 flex items-center justify-center gap-2">
                                        <AnimatePresence mode="wait">
                                            {isAdded ? (
                                                <motion.div
                                                    key="check"
                                                    initial={{ opacity: 0, scale: 0 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0 }}
                                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                >
                                                    <Check className="h-4 w-4 stroke-[3]" />
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    key="plus"
                                                    initial={{ opacity: 0, scale: 0 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0 }}
                                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                >
                                                    <Plus className="h-4 w-4 stroke-[3]" />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                        <motion.span
                                            initial={{ opacity: 1 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {isAdded ? addedText : buttonText}
                                        </motion.span>
                                    </div>
                                </Button>
                            </motion.div>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </div>
    )
}