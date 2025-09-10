"use client"

import React, { useState } from "react"
import { motion } from "framer-motion"
import { Minus, Trash, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BatchedPO } from "../../batches/types"

interface AnimatedBatchItemProps {
  po: BatchedPO
  onRemove: () => void
  formatCurrency: (amount: number) => string
  router: any
  stackPosition?: number
}

export function AnimatedBatchItem({ 
  po, 
  onRemove, 
  formatCurrency, 
  router,
  stackPosition 
}: AnimatedBatchItemProps) {
  const [isRemoving, setIsRemoving] = useState(false)

  const handleRemove = () => {
    setIsRemoving(true)
    // Delay the actual removal to allow animation to complete
    setTimeout(() => {
      onRemove()
    }, 300)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ 
        opacity: isRemoving ? 0 : 1,
        y: isRemoving ? -10 : 0,
        scale: isRemoving ? 0.95 : 1,
        transition: { duration: 0.3, ease: "easeInOut" }
      }}
      exit={{ 
        opacity: 0, 
        y: -10, 
        scale: 0.95,
        transition: { duration: 0.2, ease: "easeIn" }
      }}
      className="group relative"
    >
      <div className={`flex items-center justify-between p-3 bg-background rounded-lg border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30 transition-all duration-200 select-none ${
        isRemoving ? 'opacity-50' : 'hover:shadow-lg hover:shadow-gray-900/10 dark:hover:shadow-gray-900/40'
      }`}>
        <div 
          className="flex-1 min-w-0 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-gray-600/20 rounded p-1 -m-1 transition-colors"
          onClick={() => router.push(`/purchase-orders/${po.id}`)}
          title="Click to view PO details"
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              {stackPosition !== undefined && stackPosition < 3 && (
                <div className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-medium ${
                  stackPosition === 0 
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                    : stackPosition === 1
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                  {stackPosition + 1}
                </div>
              )}
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {po.orderNumber}
              </p>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100 ml-2">
              {formatCurrency(po.totalAmount / 100)}
            </span>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
            {po.vendor}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            {new Date(po.date).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </p>
        </div>
        
        <div className="flex items-center space-x-2 ml-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            disabled={isRemoving}
            className="h-8 w-8 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 rounded-full group/button"
            title="Remove PO"
          >
            <div className="relative">
              <Trash2 className="h-3.5 w-3.5 transition-transform duration-200 group-hover/button:scale-110" />
              <div className="absolute inset-0 rounded-full bg-red-100 dark:bg-red-900/30 scale-0 group-hover/button:scale-100 transition-transform duration-200 -z-10" />
            </div>
          </Button>
        </div>
      </div>
    </motion.div>
  )
} 