"use client"

import React from "react"
import { useDroppable } from '@dnd-kit/core'

interface DroppableAreaProps {
  children: React.ReactNode
  id?: string
  activeId?: string | null
}

export function DroppableArea({ 
  children, 
  id = 'batch-droppable',
  activeId
}: DroppableAreaProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
  })

  return (
    <div 
      ref={setNodeRef}
      className={`h-full transition-all duration-200 ${
        isOver ? 'bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-400 dark:ring-blue-500' : ''
      } ${
        activeId ? 'ring-1 ring-dashed ring-gray-300 dark:ring-gray-600' : ''
      }`}
    >
      {children}
    </div>
  )
} 