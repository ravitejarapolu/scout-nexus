"use client"

import { ProductComparisonCard } from "@/components/ai-search/product-comparison-card"
import { Markdown } from "@/components/ai-search/markdown"
import { Search } from "lucide-react"

interface UserMessageProps {
  content: string
}

export function UserMessage({ content }: UserMessageProps) {
  // Handle special message types
  if (content.startsWith('PRODUCT_COMPARISON_REQUEST:')) {
    try {
      const data = JSON.parse(content.replace('PRODUCT_COMPARISON_REQUEST:', ''))
      data.visual.price = Number(data.visual.price) / 100;
      return (
        <div className="flex justify-end">
          <div className="max-w-[80%] space-y-3">
            <ProductComparisonCard productData={data.visual} />
            <div className="p-3 rounded-lg rounded-br-none border-2 border-blue-400 bg-transparent text-scout-slate-100 text-sm flex items-center gap-2">
              <Search className="w-4 h-4" />
              <p>Analyzing product for marketplace comparison...</p>
            </div>
          </div>
        </div>
      )
    } catch (error) {
      console.error('Error parsing comparison data:', error)
      return (
        <div className="flex justify-end">
          <div className="max-w-[80%] p-3 rounded-lg rounded-br-none border-2 border-red-400 bg-transparent text-red-400">
            <p className="text-sm">Error displaying comparison request</p>
          </div>
        </div>
      )
    }
  }

  if (content.startsWith('PRODUCT_COMPARISON_WITH_OPTIMIZATION:')) {
    try {
      const data = JSON.parse(content.replace('PRODUCT_COMPARISON_WITH_OPTIMIZATION:', ''))
      return (
        <div className="flex justify-end">
          <div className="max-w-[80%] space-y-3">
            <ProductComparisonCard productData={data.product} />
            <div className="p-3 rounded-lg rounded-br-none border-2 bg-transparent text-scout-slate-100 text-sm flex items-center gap-2">
              <Search className="w-4 h-4" />
              <p>Analyzing product with optimization preferences...</p>
            </div>
          </div>
        </div>
      )
    } catch (error) {
      console.error('Error parsing optimization comparison data:', error)
      return (
        <div className="flex justify-end">
          <div className="max-w-[80%] p-3 rounded-lg rounded-br-none border-2 border-red-400 bg-transparent text-red-400">
            <p className="text-sm">Error displaying optimization comparison request</p>
          </div>
        </div>
      )
    }
  }

  // Regular user message - transparent with border styling
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] p-4 rounded-lg rounded-br-none border-2 bg-transparent text-scout-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-xs font-medium text-green-400 uppercase tracking-wide">You</span>
        </div>
        <div className="text-scout-slate-100">
          <Markdown>{content}</Markdown>
        </div>
      </div>
    </div>
  )
} 