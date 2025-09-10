"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { ProductDetailPage } from "@/components/marketplace/product-detail-page"
import { Loader2 } from "lucide-react"
import { SavingsProvider } from "@/hooks/use-savings"

export default function ProductPage() {
  const params = useParams()
  const vendorSku = params['vendor-sku'] as string

  if (!vendorSku) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Invalid product URL</p>
        </div>
      </div>
    )
  }

  // Extract SKU from vendor-sku format (e.g., "ferguson-12345" -> "12345")
  const sku = vendorSku.includes('-') ? vendorSku.split('-').pop() : vendorSku

  if (!sku) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Invalid product SKU format</p>
        </div>
      </div>
    )
  }

  return (
    <SavingsProvider>
      <ProductDetailPage sku={sku} />
    </SavingsProvider>
  )
}
