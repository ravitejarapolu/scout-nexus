"use client"

import { ToolInvocation } from "ai"
import { Product } from "@/types"
import { AIComparisonResult } from "@/components/ai-search/ai-comparison-result"
import { ProductSearchResults } from "@/components/ai-search/product-search-results"
import { 
  ProductSearchLoading,
  ComparisonAnalysisLoading,
  GenericToolLoading 
} from "@/components/ai-search/tool-loading-states"
import { Markdown } from "@/components/ai-search/markdown"
import { ProductCard } from "@/components/ai-search/product-card"


interface AIMessageProps {
  content: string
  toolInvocations?: ToolInvocation[]
  isLoading: boolean
  onAddToPO: (product: Product) => void
}

export function AIMessage({ 
  content, 
  toolInvocations, 
  isLoading, 
  onAddToPO 
}: AIMessageProps) {
  return (
    <div className="flex justify-start">
      <div className="p-3 rounded-lg rounded-bl-none bg-scout-slate-800 text-scout-slate-200 w-full">
        
        {/* Only show content if there are no tool invocations - render beautifully */}
        {content && !toolInvocations?.length && (
          <div className="bg-scout-slate-700/30 rounded-lg p-4 border border-scout-slate-600/50">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span className="text-xs font-medium text-scout-slate-400 uppercase tracking-wide">Scout AI</span>
            </div>
            <Markdown>{content}</Markdown>
          </div>
        )}

        {/* Render tool invocations FIRST */}
        <div className="space-y-4">
          {toolInvocations?.map(toolInvocation => {
            const { toolName, toolCallId, state } = toolInvocation

            if (state === 'result') {
              
              // Product Search Results (from search_similar_products)
              if (toolName === 'search_similar_products') {
                try {
                  const searchData = JSON.parse(toolInvocation.result as string)
                  return (
                    <div key={toolCallId}>
                      <ProductSearchResults
                        searchResults={{
                          searchTerm: searchData.searchTerm,
                          products: searchData.products
                        }}
                        onAddToPO={onAddToPO}
                      />
                    </div>
                  )
                } catch (error) {
                  console.error('❌ Error parsing search results:', error)
                  return (
                    <div key={toolCallId} className="text-red-400 p-3 bg-red-900/20 rounded border border-red-500">
                      <p className="text-sm">Unable to display search results</p>
                    </div>
                  )
                }
              }

              // Product Comparison Analysis
              if (toolName === 'analyze_product_comparison') {
                try {
                  const comparisonData = JSON.parse(toolInvocation.result as string)
                  return (
                    <div key={toolCallId}>
                      <AIComparisonResult data={comparisonData} />
                    </div>
                  )
                } catch (error) {
                  console.error('❌ Error parsing comparison data:', error)
                  return (
                    <div key={toolCallId} className="text-red-400 p-3 bg-red-900/20 rounded border border-red-500">
                      <p className="text-sm">Unable to display comparison results</p>
                    </div>
                  )
                }
              }

              // Shipping-Focused Product Comparison Analysis
              if (toolName === 'analyze_product_comparison_shipping') {
                try {
                  const comparisonData = JSON.parse(toolInvocation.result as string)
                  return (
                    <div key={toolCallId}>
                      <AIComparisonResult data={comparisonData} />
                    </div>
                  )
                } catch (error) {
                  console.error('❌ Error parsing shipping comparison data:', error)
                  return (
                    <div key={toolCallId} className="text-red-400 p-3 bg-red-900/20 rounded border border-red-500">
                      <p className="text-sm">Unable to display shipping comparison results</p>
                    </div>
                  )
                }
              }

              // Optimization Selection
              if (toolName === 'optimization_selection') {
                try {
                  const optimizationData = JSON.parse(toolInvocation.result as string)
                  if (optimizationData.type === "OPTIMIZATION_CHOICE_REQUIRED") {
                    return (
                      <div key={toolCallId} className="relative">
                        {/* Professional Card Design */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl border border-blue-200/50 dark:border-blue-800/50 shadow-lg overflow-hidden">
                          {/* Header */}
                          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                              <h3 className="font-semibold text-white text-lg">Optimization Preferences</h3>
                            </div>
                            <p className="text-blue-100 text-sm mt-1">Choose your priority for product analysis</p>
                          </div>
                          
                          {/* Content */}
                          <div className="p-6">
                            {/* Product Info */}
                            <div className="mb-6 p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg border border-blue-100 dark:border-slate-700">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-slate-900 dark:text-slate-100 text-sm">
                                    {optimizationData.product.name}
                                  </h4>
                                  <p className="text-xs text-slate-600 dark:text-slate-400">
                                    SKU: {optimizationData.product.sku}
                                  </p>
                                </div>
                                <div className="text-right">
                                
                                  <p className="text-xs text-slate-600 dark:text-slate-400">
                                    {optimizationData.product.vendor}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Choice Options */}
                            <div className="space-y-4">
                              <h4 className="font-medium text-slate-900 dark:text-slate-100 text-center mb-4">
                                What's your main priority for this comparison?
                              </h4>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Shipping Option */}
                                <button 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    // Append shipping choice to chat
                                    const event = new CustomEvent('optimization-choice', { 
                                      detail: { choice: 'shipping' } 
                                    });
                                    window.dispatchEvent(event);
                                  }}
                                  className="group relative p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                                >
                                  <div className="flex flex-col items-center text-center space-y-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                                      <span className="text-2xl">🚚</span>
                                    </div>
                                    <div>
                                      <h5 className="font-semibold text-blue-900 dark:text-blue-100 text-lg">
                                        Fast Shipping
                                      </h5>
                                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        Find alternatives with faster delivery and better availability
                                      </p>
                                    </div>
                                  </div>
                                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  </div>
                                </button>

                                {/* Cost Option */}
                                <button 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    // Append cost choice to chat
                                    const event = new CustomEvent('optimization-choice', { 
                                      detail: { choice: 'cost' } 
                                    });
                                    window.dispatchEvent(event);
                                  }}
                                  className="group relative p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border-2 border-green-200 dark:border-green-700 hover:border-green-400 dark:hover:border-green-500 transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                                >
                                  <div className="flex flex-col items-center text-center space-y-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                                      <span className="text-2xl">💰</span>
                                    </div>
                                    <div>
                                      <h5 className="font-semibold text-green-900 dark:text-green-100 text-lg">
                                        Cost Savings
                                      </h5>
                                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                                        Find the most affordable alternatives with similar quality
                                      </p>
                                    </div>
                                  </div>
                                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  </div>
                                </button>
                              </div>
                            </div>

                            {/* Footer */}
                            <div className="mt-6 pt-4 border-t border-blue-200 dark:border-blue-800">
                              <p className="text-xs text-center text-slate-600 dark:text-slate-400">
                                Click a button above or type your choice in the chat input below
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return (
                    <div key={toolCallId} className="p-3 bg-scout-slate-700/50 rounded border border-scout-slate-600">
                      <p className="text-sm text-scout-slate-300">
                        ✅ Optimization selection completed
                      </p>
                    </div>
                  )
                } catch (error) {
                  console.error('❌ Error parsing optimization data:', error)
                  return (
                    <div key={toolCallId} className="text-red-400 p-3 bg-red-900/20 rounded border border-red-500">
                      <p className="text-sm">Unable to display optimization selection</p>
                    </div>
                  )
                }
              }

              // Property Purchase History
              if (toolName === 'property_purchase_history') {
                try {
                  const historyData = JSON.parse(toolInvocation.result as string)
                  
                  // Property list display
                  if (historyData.type === "PROPERTY_LIST") {
                    return (
                      <div key={toolCallId} className="relative">
                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-2xl border border-indigo-200/50 dark:border-indigo-800/50 shadow-xl overflow-hidden">
                          {/* Header */}
                          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                              <div>
                                <h3 className="font-semibold text-white text-lg">Property Selection</h3>
                                <p className="text-indigo-100 text-sm">Choose a property to view its purchase history</p>
                              </div>
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="p-6">
                            <p className="text-slate-700 dark:text-slate-300 mb-4">{historyData.message}</p>
                            
                            {/* Properties Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {historyData.properties.map((property: any) => (
                                <button
                                  key={property.propertyId}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const event = new CustomEvent('property-selection', { 
                                      detail: { propertyId: property.propertyId, propertyName: property.name } 
                                    });
                                    window.dispatchEvent(event);
                                  }}
                                  className="group relative p-5 bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border-2 border-indigo-200 dark:border-indigo-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] overflow-hidden"
                                >
                                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-full blur-3xl opacity-50 -mr-16 -mt-16 group-hover:opacity-70 transition-opacity"></div>
                                  <div className="relative flex flex-col items-start text-left">
                                    <div className="flex items-center gap-2 mb-2">
                                      <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                      </div>
                                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                                        {property.name}
                                      </h4>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                                      {property.address}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs">
                                      <div className="flex items-center gap-1.5">
                                        <div className="w-4 h-4 bg-blue-100 dark:bg-blue-900/50 rounded flex items-center justify-center">
                                          <span className="text-blue-600 dark:text-blue-400 text-[10px] font-bold">{property.totalPOs}</span>
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400">Orders</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <div className="w-4 h-4 bg-green-100 dark:bg-green-900/50 rounded flex items-center justify-center">
                                          <span className="text-green-600 dark:text-green-400 text-[10px] font-bold">{property.totalPurchases}</span>
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400">Items</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                  </div>
                                </button>
                              ))}
                            </div>
                            
                            <div className="mt-4 text-xs text-center text-slate-600 dark:text-slate-400">
                              {historyData.nextStep}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  
                  // Purchase history results display
                  if (historyData.type === "PURCHASE_HISTORY_RESULTS" || historyData.type === "PROPERTY_PURCHASE_HISTORY") {
                    return (
                      <div key={toolCallId} className="space-y-4">
                        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-2xl border border-emerald-200/50 dark:border-emerald-800/50 shadow-xl overflow-hidden">
                          {/* Header */}
                          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                  </svg>
                                </div>
                                <div>
                                  <h3 className="font-semibold text-white text-lg">Purchase History</h3>
                                  {historyData.propertyName && (
                                    <p className="text-emerald-100 text-sm">{historyData.propertyName}</p>
                                  )}
                                </div>
                              </div>
                              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5">
                                <span className="text-white text-sm font-medium">
                                  {historyData.totalItems || historyData.purchases?.length || 0} Items
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="p-6">
                            <p className="text-slate-700 dark:text-slate-300 mb-4">{historyData.message}</p>
                            {historyData.totalFound && historyData.showing && historyData.totalFound > historyData.showing && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                                Showing {historyData.showing} of {historyData.totalFound} total items
                              </p>
                            )}
                          </div>
                        </div>
                        
                        {/* Product Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {historyData.purchases.map((purchase: any, index: number) => (
                            <div key={`${purchase.sku}-${index}`} className="space-y-2">
                              <ProductCard
                                id={purchase.sku}
                                sku={purchase.sku}
                                name={purchase.name}
                                price={purchase.unitPrice || 0}
                                image={purchase.image || ''}
                                shippingInfo={purchase.shippingInfo || 'Ships in 3-5 days'}
                                vendor={purchase.vendor}
                                stockStatus={purchase.stockStatus}
                                rating={purchase.rating}
                                uom={purchase.uom}
                                onAddToPO={onAddToPO}
                              />
                              {/* Purchase Info */}
                              <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-900/50 dark:to-gray-900/50 rounded-xl p-4 backdrop-blur-sm border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-900/50 rounded flex items-center justify-center">
                                    <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  </div>
                                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Purchase Order Details</span>
                                </div>
                                <div className="space-y-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                      PO #{purchase.poNumber}
                                    </span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                      {new Date(purchase.poDate).toLocaleDateString('en-US', { 
                                        month: 'short', 
                                        day: 'numeric', 
                                        year: 'numeric' 
                                      })}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center gap-3">
                                      <span className="text-xs text-slate-600 dark:text-slate-400">
                                        Quantity: <span className="font-semibold text-slate-700 dark:text-slate-300">{purchase.quantity}</span>
                                      </span>
                                      {purchase.brand && (
                                        <span className="text-xs text-slate-600 dark:text-slate-400">
                                          Brand: <span className="font-semibold text-slate-700 dark:text-slate-300">{purchase.brand}</span>
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(purchase.totalPrice / 100)}
                                    </span>
                                  </div>
                                  {(purchase.propertyName || historyData.propertyName) && (
                                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                                      <div className="flex items-center gap-1.5">
                                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                                          {purchase.propertyName || historyData.propertyName}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  }
                  

                  
                  // Error display
                  if (historyData.type === "ERROR") {
                    return (
                      <div key={toolCallId} className="bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-800 p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                            <span className="text-white">!</span>
                          </div>
                          <p className="text-red-700 dark:text-red-300">{historyData.message}</p>
                        </div>
                      </div>
                    )
                  }
                  
                  return null
                } catch (error) {
                  console.error('❌ Error parsing property purchase history data:', error)
                  return (
                    <div key={toolCallId} className="text-red-400 p-3 bg-red-900/20 rounded border border-red-500">
                      <p className="text-sm">Unable to display purchase history data</p>
                    </div>
                  )
                }
              }

              // For unknown tools, show a clean message instead of raw JSON
              return (
                <div key={toolCallId} className="p-3 bg-scout-slate-700/50 rounded border border-scout-slate-600">
                  <p className="text-sm text-scout-slate-300">
                    ✅ Completed: {toolName}
                  </p>
                </div>
              )
            } 
            
            // Tool is loading - show beautiful loading states
            else {
              return (
                <div key={toolCallId} className="skeleton">
                  {toolName === 'search_similar_products' ? (
                    <ProductSearchLoading />
                  ) : toolName === 'analyze_product_comparison' ? (
                    <ComparisonAnalysisLoading />
                  ) : toolName === 'analyze_product_comparison_shipping' ? (
                    <ComparisonAnalysisLoading />
                  ) : toolName === 'optimization_selection' ? (
                    <GenericToolLoading toolName="Optimization Selection" />
                  ) : toolName === 'property_purchase_history' ? (
                    <GenericToolLoading toolName="Property Purchase History" />
                  ) : (
                    <GenericToolLoading toolName={toolName} />
                  )}
                </div>
              )
            }
          })}
        </div>

        {/* Show content AFTER tool results when tools are present (except search tools and property history which don't need commentary) */}
        {content && toolInvocations && toolInvocations.length > 0 && 
         !toolInvocations.some(inv => inv.toolName === 'search_similar_products' || inv.toolName === 'property_purchase_history') && (
          <div className="mt-6 pt-4 border-t border-scout-slate-700/50">
            <div className="bg-scout-slate-700/30 rounded-lg p-4 border border-scout-slate-600/50">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span className="text-xs font-medium text-scout-slate-400 uppercase tracking-wide">Scout AI</span>
              </div>
              <Markdown>{content}</Markdown>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 