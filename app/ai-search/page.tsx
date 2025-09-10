"use client"

import { SavingsProvider } from "@/hooks/use-savings"
import { POWidget } from "@/components/marketplace/po-widget"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { AISearch } from "@/components/ai-search/ai-search"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

function ScoutAISearchContent() {
  const searchParams = useSearchParams()
  const [productData, setProductData] = useState<any>(null)
  
  const {
    showPOWidget,
    setShowPOWidget,
    poItems,
    handleUpdateQuantity,
    handleSavePO,
    clearItems,
    supplierInfo
  } = useSharedPOWidget()

  useEffect(() => {
    const productParam = searchParams.get('product')
    if (productParam) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(productParam))
        setProductData(decodedData)
      } catch (error) {
        console.error('Error parsing product data:', error)
      }
    }
  }, [searchParams])

  return (
    <>
      <AISearch initialProductData={productData} />
      
      {/* Purchase Order Widget */}
      <POWidget
        showPOWidget={showPOWidget}
        setShowPOWidget={setShowPOWidget}
        items={poItems}
        onUpdateQuantity={handleUpdateQuantity}
        onSavePO={handleSavePO}
        clearItems={clearItems}
        propertyId="01"
        orderedBy="George Williams"
        supplier="Chadwell Supply"
        supplierInfo={supplierInfo}
      />
    </>
  )
}

export default function ScoutAISearchPage() {
  return (
    <SavingsProvider>
      <ScoutAISearchContent />
    </SavingsProvider>
  )
}
