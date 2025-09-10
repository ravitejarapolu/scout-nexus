"use client"

import freqProductsData from "@/data/freq_prods.json"
import { ProductCard } from "./product-card"
import type { Product } from "@/types"

// Assuming freq_prods.json is an array of Product objects
const mostFrequentProducts: Product[] = freqProductsData.products.flat().slice(0, 3).map(product => ({
  ...product,
  price: product.price,
  stockLevel: typeof product.stockLevel === 'string' ? parseInt(product.stockLevel) || null : product.stockLevel,
  rating: typeof product.rating === 'string' ? parseFloat(product.rating) || undefined : product.rating
}))


export function MostFrequentProducts({ handleAddToPO }: { handleAddToPO: (product: Product) => void }) {
  return (
    <div className="mb-10">
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8`}>
        {mostFrequentProducts.map((product, idx) => (
          <ProductCard
            key={product.id || product.sku || idx}
            id={product.id}
            name={product.name}
            vendor={product.vendor || "Unknown Vendor"}
            price={product.price}
            image={product.image}
            stockLevel={product.stockLevel}
            stockStatus={product.stockStatus}
            shippingInfo={product.shippingInfo}
            orderFrequency={product.orderFrequency}
            rating={product.rating}
            sku={product.sku}
            onAddToPO={handleAddToPO}
            variant="frequently-purchased"
          />
        ))}
      </div>
    </div>
  )
}
