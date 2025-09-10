"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { useSavings, SavingsProvider } from "@/hooks/use-savings"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, CreditCard, Package, Truck, Shield, Check, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import Image from "next/image"

interface POItem {
  id: string
  sku: string
  name: string
  price: number
  image: string
  shippingInfo: string
  orderFrequency?: string
  uom?: string
  vendor?: string
  stockStatus?: string
  stockLevel?: number | null
  rating?: number
  category?: string
  quantityInPO: number
}

function CheckoutContent() {
  const { isPublicViewActive } = useAuth()
  const { poItems, clearItems } = useSharedPOWidget()
  const { savingsPercentage } = useSavings()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderVendorCount, setPlacedOrderVendorCount] = useState(0)

  // Redirect if not in public view
  useEffect(() => {
    if (!isPublicViewActive) {
      router.push('/marketplace')
      return
    }
  }, [isPublicViewActive, router])

  // Group items by vendor
  const itemsByVendor = poItems.reduce((acc: Record<string, POItem[]>, item) => {
    const vendor = item.vendor || 'Unknown Vendor'
    if (!acc[vendor]) {
      acc[vendor] = []
    }
    acc[vendor].push(item)
    return acc
  }, {})

  const vendors = Object.keys(itemsByVendor)
  const [activeVendorTab, setActiveVendorTab] = useState(vendors[0] || '')

  // Update active tab when vendors change
  useEffect(() => {
    if (vendors.length > 0 && !vendors.includes(activeVendorTab)) {
      setActiveVendorTab(vendors[0])
    }
  }, [vendors, activeVendorTab])

  // Calculate totals per vendor (prices are in cents, so convert for calculations)
  const getVendorTotals = (vendorItems: POItem[]) => {
    const subtotal = vendorItems.reduce((sum: number, item: POItem) => sum + ((item.price / 100) * item.quantityInPO), 0)
    const savings = subtotal * (savingsPercentage / 100)
    const tax = subtotal * 0.07
    const shipping = subtotal > 50 ? 0 : 9.99
    const finalTotal = subtotal + tax + shipping
    return { subtotal, savings, tax, shipping, finalTotal }
  }

  // Calculate overall totals (prices are in cents, so convert for calculations)
  const totalAmount = poItems.reduce((sum: number, item: POItem) => sum + ((item.price / 100) * item.quantityInPO), 0)
  const overallSavings = totalAmount * (savingsPercentage / 100)
  const overallTax = totalAmount * 0.07
  const overallShipping = totalAmount > 50 ? 0 : 9.99
  const overallFinalTotal = totalAmount + overallTax + overallShipping

  const handlePlaceOrder = async () => {
    setIsProcessing(true)
    
    try {
      // Store vendor count before clearing cart
      const vendorCount = vendors.length
      setPlacedOrderVendorCount(vendorCount)
      
      // Simulate order processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Clear cart and show success
      clearItems()
      setOrderPlaced(true)
      toast.success(vendorCount > 1 ? `${vendorCount} orders placed successfully!` : "Order placed successfully!")
      
      // Redirect after showing success
      setTimeout(() => {
        router.push('/marketplace')
      }, 3000)
      
    } catch (error) {
      toast.error("Failed to place order")
    } finally {
      setIsProcessing(false)
    }
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center"
        >
          <Card className="p-6">
            <div className="flex flex-col items-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"
              >
                <Check className="w-8 h-8 text-green-600" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {placedOrderVendorCount > 1 ? "Orders Confirmed!" : "Order Confirmed!"}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {placedOrderVendorCount > 1 
                    ? `Your ${placedOrderVendorCount} orders have been placed successfully and will be processed shortly.`
                    : "Your order has been placed successfully and will be processed shortly."}
                </p>
              </div>
              <Button 
                onClick={() => router.push('/marketplace')}
                className="w-full"
              >
                Continue Shopping
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (!isPublicViewActive) {
    return null
  }

  // Show empty cart state for public users with no items
  if (poItems.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center"
        >
          <Card className="p-8">
            <div className="flex flex-col items-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center"
              >
                <ShoppingCart className="w-10 h-10 text-gray-400" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Your Cart is Empty
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Looks like you haven't added any items to your cart yet. Browse our marketplace to find great deals!
                </p>
              </div>
              <Button 
                onClick={() => router.push('/marketplace')}
                className="w-full"
                size="lg"
              >
                <Package className="w-4 h-4 mr-2" />
                Browse Marketplace
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

    return (
     <div className="min-h-screen bg-background">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/marketplace')}
            className="flex items-center gap-2"
            aria-label="Back to Marketplace"
          >
            <ArrowLeft className="w-4 h-4" />
      
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Checkout</h1>
            <p className="text-gray-600 dark:text-gray-400">Review your order and complete your purchase</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2 space-y-6">
            {vendors.length > 1 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Order Items by Vendor ({poItems.length} total items)
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Your items are grouped by vendor. Each vendor will be processed as a separate order.
                  </p>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeVendorTab} onValueChange={setActiveVendorTab}>
                    <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {vendors.map((vendor) => (
                        <TabsTrigger key={vendor} value={vendor} className="flex items-center gap-2">
                          <span className="font-medium">{vendor}</span>
                          <Badge variant="secondary" className="ml-1">
                            {itemsByVendor[vendor].length} items
                          </Badge>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    
                    {vendors.map((vendor) => {
                      const vendorItems = itemsByVendor[vendor]
                      const vendorTotals = getVendorTotals(vendorItems)
                      
                      return (
                        <TabsContent key={vendor} value={vendor} className="mt-6">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <h3 className="text-lg font-semibold">{vendor}</h3>
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  {vendorItems.length} items • Subtotal: {new Intl.NumberFormat("en-US", { 
                                    style: "currency", 
                                    currency: "USD" 
                                  }).format(vendorTotals.subtotal)}
                                </p>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              {vendorItems.map((item: POItem) => (
                                <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                                  <div className="w-16 h-16 relative">
                                    <Image
                                      src={item.image || "/placeholder.jpg"}
                                      alt={item.name}
                                      fill
                                      className="object-contain rounded"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <h3 className="font-medium text-gray-900 dark:text-gray-100">{item.name}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">SKU: {item.sku}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium">Qty: {item.quantityInPO}</p>
                                    <p className="text-lg font-bold text-green-600">
                                      {new Intl.NumberFormat("en-US", { 
                                        style: "currency", 
                                        currency: "USD" 
                                      }).format(item.price/100 * item.quantityInPO)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                            
                            {/* Vendor-specific order summary */}
                            <div className="bg-muted p-4 rounded-lg">
                              <h4 className="font-medium mb-3">{vendor} Order Summary</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span>Subtotal ({vendorItems.length} items)</span>
                                  <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(vendorTotals.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-green-600">
                                  <span>Savings ({savingsPercentage}%)</span>
                                  <span>-{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(vendorTotals.savings)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Shipping</span>
                                  <span className={vendorTotals.shipping === 0 ? "text-green-600" : ""}>
                                    {vendorTotals.shipping === 0 ? "FREE" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(vendorTotals.shipping)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Tax</span>
                                  <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(vendorTotals.tax)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-medium">
                                  <span>Vendor Total</span>
                                  <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(vendorTotals.finalTotal)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                      )
                    })}
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Order Items ({poItems.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {poItems.map((item: POItem) => (
                    <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="w-16 h-16 relative">
                        <Image
                          src={item.image || "/placeholder.jpg"}
                          alt={item.name}
                          fill
                          className="object-contain rounded"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-gray-100">{item.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">SKU: {item.sku}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Vendor: {item.vendor}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">Qty: {item.quantityInPO}</p>
                        <p className="text-lg font-bold text-green-600">
                          {new Intl.NumberFormat("en-US", { 
                            style: "currency", 
                            currency: "USD" 
                          }).format((item.price / 100) * item.quantityInPO)}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" placeholder="John" />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" placeholder="Doe" />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" placeholder="123 Main St" />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" placeholder="New York" />
                  </div>
                  <div>
                    <Label htmlFor="zip">ZIP Code</Label>
                    <Input id="zip" placeholder="10001" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input id="expiry" placeholder="MM/YY" />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input id="cvv" placeholder="123" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {vendors.length > 1 ? "Overall Order Summary" : "Order Summary"}
                </CardTitle>
                {vendors.length > 1 && (
                  <p className="text-sm text-muted-foreground">
                    Combined total for all {vendors.length} vendors
                  </p>
                )}
              </CardHeader>
                             <CardContent className="space-y-4">
                 <div className="flex justify-between">
                   <span>Subtotal ({poItems.length} items)</span>
                   <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(totalAmount)}</span>
                 </div>
                
                <div className="flex justify-between text-green-600">
                  <span>Savings ({savingsPercentage}%)</span>
                  <span>-{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(overallSavings)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className={overallShipping === 0 ? "text-green-600" : ""}>
                    {overallShipping === 0 ? "FREE" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(overallShipping)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(overallTax)}</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(overallFinalTotal)}</span>
                </div>

                <Button 
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full"
                  size="lg"
                >
                  {isProcessing 
                    ? "Processing..." 
                    : vendors.length > 1 
                      ? `Place Orders (${vendors.length} vendors)` 
                      : "Place Order"}
                </Button>

                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Shield className="w-4 h-4" />
                  <span>Secure checkout powered by Scout</span>
                </div>
              </CardContent>
            </Card>

            {/* Savings Highlight */}
            <Card className="bg-green-50 dark:bg-green-950/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <Badge variant="success" >
                    {savingsPercentage}% OFF
                  </Badge>
                  <span className="font-medium">You're saving</span>
                </div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(overallSavings)}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  with Scout's wholesale pricing
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
              </div>
      </div>
    )
  }

export default function CheckoutPage() {
  return (
    <SavingsProvider>
      <CheckoutContent />
    </SavingsProvider>
  )
}
