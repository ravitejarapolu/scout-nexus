"use client"

import { useChat } from '@ai-sdk/react'
import { useState, useEffect, useRef } from "react"
import { useProductComparison } from "@/contexts/product-comparison-context"
import { useSharedPOWidget } from "@/hooks/use-shared-po-widget"
import { useProperty } from "@/contexts/property-context"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

import { AIMessage } from "@/components/ai-search/ai-message"
import { UserMessage } from "@/components/ai-search/user-message"
import { AISearchInput } from "@/components/ai-search/ai-search-input"
import { AISearchOverview } from "@/components/ai-search/ai-search-overview"

interface AISearchProps {
  initialProductData?: any
}

export function AISearch({ initialProductData }: AISearchProps) {
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [showOverview, setShowOverview] = useState(false)
  const { comparisonData, clearComparisonData, hasComparisonData } = useProductComparison()
  const { handleAddToPO } = useSharedPOWidget()
  const { selectedProperty } = useProperty()
  
  const lastProcessedComparisonSku = useRef<string | null>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const lastAIMessageRef = useRef<HTMLDivElement>(null)
  const isProcessingRef = useRef(false)

  // AI SDK Chat Hook with property information
  const { 
    messages, 
    input, 
    handleInputChange, 
    handleSubmit, 
    isLoading, 
    append,
    error,
    reload,
    stop
  } = useChat({
    api: '/api/chat',
    maxSteps: 3,
    body: {
      propertyName: selectedProperty?.name || '',
      propertyAddress: selectedProperty?.address || ''
    },
    onError: (error) => {
      console.error('Chat error:', error)
    },
    onFinish: (message) => {
      console.log('Chat response finished:', message)
    }
  })

  // Check if we're in chat mode
  const isChatMode = messages.length > 0
  const [isInputFocused, setIsInputFocused] = useState(true)
  
  // Auto-stop stream when search results are complete to prevent infinite loops
  useEffect(() => {
    if (isLoading && messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage?.toolInvocations) {
        const hasCompletedSearch = lastMessage.toolInvocations.some(inv => 
          (inv.toolName === 'search_similar_products' || inv.toolName === 'property_purchase_history') && 
          inv.state === 'result'
        )
        if (hasCompletedSearch) {
          // Stop the stream immediately when search results are complete
          const stopTimer = setTimeout(() => {
            if (isLoading) {
              stop()
            }
          }, 100)
          
          return () => clearTimeout(stopTimer)
        }
      }
    }
  }, [messages, isLoading, stop])

  // Reset loading state if there's an error
  useEffect(() => {
    if (error) {
      console.error('Chat error occurred:', error)
      // Don't auto-reload as it can cause infinite loops
      // Let user manually retry if needed
    }
  }, [error])

  // Scroll to AI response start when new message begins
  useEffect(() => {
    if (messages.length > 0 && lastAIMessageRef.current) {
      const lastMessage = messages[messages.length - 1]
      
      // If the last message is from assistant and we're loading (new response starting)
      if (lastMessage.role === 'assistant' && isLoading) {
        setTimeout(() => {
          lastAIMessageRef.current?.scrollIntoView({ 
            behavior: "smooth", 
            block: "start" 
          })
        }, 100)
      }
    }
  }, [messages.length, isLoading])

  // Control overview animation timing
  useEffect(() => {
    if (isInitialLoad && !isChatMode) {
      const timer = setTimeout(() => {
        setShowOverview(true)
      }, 300) // Small delay for smooth entrance
      
      return () => clearTimeout(timer)
    } else {
      setShowOverview(false)
    }
  }, [isInitialLoad, isChatMode])

  // Handle product comparison from context
  useEffect(() => {
    if (hasComparisonData && comparisonData) {
      const currentSku = comparisonData.sku
      
      if (currentSku !== lastProcessedComparisonSku.current) {
        lastProcessedComparisonSku.current = currentSku
        setIsInitialLoad(false)
        
        // Create a new object instead of mutating the original
        const processedComparisonData = {
          ...comparisonData,
          // Keep price in cents for data consistency
        }

        const comparisonMessage = `PRODUCT_COMPARISON_REQUEST:${JSON.stringify({
          visual: processedComparisonData,
          prompt: `Please analyze this product for comprehensive marketplace comparison:

          Product Name: ${processedComparisonData.name}
          SKU: ${processedComparisonData.sku}
          Price: $${processedComparisonData.price / 100}
          Vendor: ${processedComparisonData.vendor}
          UOM: ${processedComparisonData.uom || 'EA'}
          Stock Status: ${processedComparisonData.stockStatus}
          Rating: ${processedComparisonData.rating}
          Shipping Info: ${processedComparisonData.shippingInfo}

          Use the optimization_selection tool first to get user preferences, then use the analyze_product_comparison tool with ALL available product details.`
        })}`

        append({
          role: 'user',
          content: comparisonMessage
        })

        // Clear comparison data immediately to prevent re-triggering
        clearComparisonData()
      }
    }
  }, [hasComparisonData, comparisonData])

  // Listen for optimization choice events
  useEffect(() => {
    const handleOptimizationChoice = (event: CustomEvent) => {
      const { choice } = event.detail
      
      // Prevent duplicate events by checking if the last message is already the choice
      const lastMessage = messages[messages.length - 1]
      if (lastMessage?.role === 'user' && lastMessage?.content === choice) {
        return // Already processed this choice
      }
      
      // Prevent rapid multiple calls
      if (isProcessingRef.current) return
      isProcessingRef.current = true
      
      append({
        role: 'user',
        content: choice
      })
      
      // Reset processing flag after a short delay
      setTimeout(() => {
        isProcessingRef.current = false
      }, 500)
    }

    window.addEventListener('optimization-choice', handleOptimizationChoice as EventListener)
    
    return () => {
      window.removeEventListener('optimization-choice', handleOptimizationChoice as EventListener)
    }
  }, [append, messages])

  // Listen for property selection events
  useEffect(() => {
    const handlePropertySelection = (event: CustomEvent) => {
      const { propertyId, propertyName } = event.detail
      
      // Prevent duplicate processing
      const lastMessage = messages[messages.length - 1]
      if (lastMessage?.role === 'user' && lastMessage?.content === `Selected property: ${propertyName}`) {
        return
      }
      
      // Prevent rapid multiple calls
      if (isProcessingRef.current) return
      isProcessingRef.current = true
      
      append({
        role: 'user',
        content: `Selected property: ${propertyName}`
      })
      
      // Reset processing flag after a short delay
      setTimeout(() => {
        isProcessingRef.current = false
      }, 500)
    }

    window.addEventListener('property-selection', handlePropertySelection as EventListener)
    
    return () => {
      window.removeEventListener('property-selection', handlePropertySelection as EventListener)
    }
  }, [append, messages])

  // Handle initial product data from product specifications modal
  useEffect(() => {
    if (initialProductData && !isChatMode) {
      setIsInitialLoad(false)
      
      const { productName, sku, specifications, productDetails, productData } = initialProductData
      
      // Create a comprehensive product comparison request
      const comparisonMessage = `PRODUCT_COMPARISON_REQUEST:${JSON.stringify({
        visual: {
          name: productName,
          sku: sku,
          price: productData?.price || 0,
          vendor: productData?.vendor || 'Unknown',
          uom: productData?.uom || 'EA',
          stockStatus: productData?.stockStatus || 'I',
          rating: productData?.rating || 0,
          shippingInfo: productData?.shippingInfo || '',
          image: productData?.image || ''
        },
        specifications: specifications,
        productDetails: productDetails,
        prompt: `Please analyze this product for comprehensive marketplace comparison:

Product Name: ${productName}
SKU: ${sku}
Price: $${(productData?.price || 0) / 100}
Vendor: ${productData?.vendor || 'Unknown'}
UOM: ${productData?.uom || 'EA'}
Stock Status: ${productData?.stockStatus || 'I'}
Rating: ${productData?.rating || 0}
Shipping Info: ${productData?.shippingInfo || ''}

Use the optimization_selection tool first to get user preferences, then use the analyze_product_comparison tool with ALL available product details.`
      })}`

      append({
        role: 'user',
        content: comparisonMessage
      })
    }
  }, [initialProductData, isChatMode, append])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() === "") return
    
    // Prevent rapid submissions
    if (isProcessingRef.current) return
    
    // Allow submission even if loading (in case of stuck loading state)
    // Only prevent if we're actively loading and have input
    if (isLoading && input.trim() !== "") {
      // If loading is stuck, allow a retry after a short delay
      setTimeout(() => {
        if (isLoading) {
          // Force reload to reset stuck loading state
          reload()
        }
      }, 2000)
      return
    }
    
    isProcessingRef.current = true
    setIsInitialLoad(false)
    handleSubmit(e)
    setIsInputFocused(true)
    
    // Reset processing flag after submission
    setTimeout(() => {
      isProcessingRef.current = false
    }, 1000)
  }

  return (
    <motion.div 
      className="min-h-screen bg-scout-slate-900 text-scout-slate-200 relative pb-32"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      
      {/* AI-Powered Overview - only show when no messages */}
      <AnimatePresence mode="wait">
        {(!isChatMode && isInitialLoad) && (
          <motion.div
            key="overview"
            className="w-full flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: showOverview ? 1 : 0 }}
            exit={{ 
              opacity: 0, 
              y: -30,
              scale: 0.95 
            }}
            transition={{ 
              duration: 0.6,
              ease: "easeOut"
            }}
          >
            {/* AI Loading Pulses */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: showOverview ? 1 : 0 }}
              transition={{ delay: 0.5 }}
            >
              
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.05, 0.2, 0.05],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2
                }}
              >
                <div className="w-[600px] h-[600px] rounded-full border border-purple-500/10" />
              </motion.div>
            </motion.div>

            {/* Main Overview Content */}
            <motion.div
              className="relative z-10 w-full max-w-4xl"
              initial={{ y: 50, opacity: 0 }}
              animate={{ 
                y: showOverview ? 0 : 50, 
                opacity: showOverview ? 1 : 0 
              }}
              transition={{ 
                duration: 0.8, 
                delay: 0.4,
                ease: "easeOut"
              }}
            >
              {/* AI Header with Floating Animation */}
              <motion.div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ 
                    scale: showOverview ? 1 : 0.8, 
                    opacity: showOverview ? 1 : 0 
                  }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="inline-flex items-center gap-3 mb-4"
                >
                  {/* AI Pulse Indicator */}
                  <motion.div
                    className="relative"
                    animate={{
                      scale: [1, 1.5, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  </motion.div>
                  
                  <span className="text-sm font-medium text-blue-400 tracking-wider uppercase">
                    Scout AI Ready
                  </span>
                </motion.div>
              </motion.div>

              {/* Overview Component with Stagger */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ 
                  y: showOverview ? 0 : 30, 
                  opacity: showOverview ? 1 : 0 
                }}
                transition={{ 
                  duration: 0.7, 
                  delay: 0.8,
                  ease: "easeOut"
                }}
              >
                <AISearchOverview 
                  onExampleClick={(text: string) => {
                    handleInputChange({ target: { value: text } } as React.ChangeEvent<HTMLTextAreaElement>)
                  }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Container */}
      {isChatMode && (
        <div
          ref={messagesContainerRef}
          className="container mx-auto px-4 space-y-6 pt-8"
        >
          {messages.map((message, index) => (
            <div 
              key={message.id}
              ref={message.role === 'assistant' && index === messages.length - 1 ? lastAIMessageRef : null}
            >
              {message.role === 'user' ? (
                <UserMessage 
                  content={message.content}
                />
              ) : (
                <AIMessage 
                  content={message.content}
                  toolInvocations={message.toolInvocations}
                  isLoading={isLoading && index === messages.length - 1}
                  onAddToPO={handleAddToPO}
                />
              )}
            </div>
          ))}
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-red-300 font-medium">Connection Error</span>
              </div>
              <p className="text-red-200 text-sm mb-3">
                There was an issue processing your request. Please try again.
              </p>
              <button
                onClick={() => reload()}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm transition-colors"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}



      {/* Input - Fixed at bottom */}
        <div className="bg-background fixed bottom-0 left-1/2 w-full -translate-x-1/2 max-w-4xl mx-auto mb-2">
          <AISearchInput
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleFormSubmit}
            isLoading={isLoading}
            isChatMode={isChatMode}
            isInputFocused={isInputFocused}
          />
        </div>
      </motion.div>
  )
} 