"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"

export function ProductCardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="border rounded-lg overflow-hidden p-4 md:p-6 shadow-sm"
    >
      <Skeleton className="h-3 md:h-4 w-20 md:w-24 mb-1" />
      <Skeleton className="h-4 md:h-5 w-36 md:w-48 mb-1" />
      <Skeleton className="h-3 w-24 mb-4" /> {/* SKU skeleton */}
      <div className="flex justify-center mb-4 h-48 md:h-64 bg-gray-50">
        <div className="w-full h-full flex items-center justify-center">
          <Skeleton className="h-40 md:h-56 w-32 md:w-40" />
        </div>
      </div>
      <div className="flex justify-between items-center mb-2">
        <Skeleton className="h-6 md:h-8 w-20 md:w-24" />
        <Skeleton className="h-3 md:h-4 w-14 md:w-16" />
      </div>
      <Skeleton className="h-3 md:h-4 w-16 md:w-20 mb-4" />
      <div className="mb-4 h-[40px] md:h-[52px]"></div>
      <Skeleton className="h-8 md:h-10 w-full rounded" />
    </motion.div>
  )
}
