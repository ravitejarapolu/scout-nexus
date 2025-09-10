"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"
import { ProductCardSkeleton } from "./product-card-skeleton"

export function CategoryCarouselSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4 mb-6"
    >
      {/* Banner Skeleton */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="text-right space-y-2">
            <Skeleton className="h-6 w-20 ml-auto" />
            <Skeleton className="h-8 w-24 ml-auto" />
          </div>
        </div>
      </div>

      {/* Product Cards Skeleton */}
      <div className="relative group">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide px-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="w-[224px] md:w-[256px] flex-shrink-0">
              <ProductCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
