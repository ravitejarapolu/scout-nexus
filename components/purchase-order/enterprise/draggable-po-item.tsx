"use client"

import React from "react"
import { useDraggable } from '@dnd-kit/core'
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import type { PurchaseOrder } from "@/types"

interface DraggablePOItemProps {
  po: PurchaseOrder
  isSelected: boolean
  onSelect: (checked: boolean) => void
  formatCurrency: (amount: number) => string
  savingsPercentage: number
  router: any
}

export function DraggablePOItem({ 
  po, 
  isSelected, 
  onSelect, 
  formatCurrency, 
  savingsPercentage,
  router
}: DraggablePOItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: po.id,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 1000,
  } : undefined

  const handleNavigateClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    router.push(`/purchase-orders/${po.id}`)
  }

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onSelect(!isSelected)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center p-4 rounded-lg transition-colors group select-none w-full ${
        isDragging ? 'opacity-50' : 'opacity-100'
      } ${
        isSelected
          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-transparent dark:shadow-lg dark:shadow-gray-900/50'
          : 'bg-background border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30 hover:bg-gray-50 dark:hover:bg-gray-900/50'
      }`}
    >
      {/* Checkbox */}
      <div 
        onClick={handleCheckboxClick}
        className="flex items-center justify-center mr-4 cursor-pointer px-3 py-4 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-lg transition-colors self-stretch"
        title="Select purchase order"
      >
        <Checkbox
          checked={isSelected}
          onCheckedChange={onSelect}
          className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 pointer-events-none"
        />
      </div>

      {/* Main Content - Draggable */}
      <div 
        className={`flex-1 flex items-center transition-colors ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab hover:cursor-grab'
        }`}
        {...attributes}
        {...listeners}
        title="Drag to add to batch"
      >
        {/* Left Section - PO Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            {/* PO Number */}
            <h4 className="font-bold text-gray-900 dark:text-gray-100 text-base">
              {po.orderNumber}
            </h4>
            
            {/* Property Badge */}
            <Badge 
              variant="secondary" 
              className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 text-xs font-medium rounded-full"
            >
              {po.propertyName || 'No Property'}
            </Badge>
          </div>
          
          {/* Vendor and Date */}
          <div className="space-y-0.5">
            <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
              {po.vendor}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {new Date(po.date).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </div>
            {po.recipientEmail && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Sent to: {po.recipientEmail}
              </div>
            )}
          </div>
        </div>

                 {/* Right Section - Amount and Savings */}
         <div className="text-right">
           <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
             {formatCurrency(po.totalAmount / 100)}
           </div>
           <div className="inline-flex items-center bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-600 px-2 py-1 rounded-full text-xs font-medium">
             {formatCurrency((po.totalAmount / 100) * savingsPercentage / 100)} saved
           </div>
         </div>
      </div>

      {/* Overflow Menu */}
      <div 
        onClick={handleNavigateClick}
        className="ml-4 flex items-center justify-center cursor-pointer px-3 py-4 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-r-lg transition-colors self-stretch"
        title="View PO details"
      >
        <MoreHorizontal className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
      </div>
    </div>
  )
} 