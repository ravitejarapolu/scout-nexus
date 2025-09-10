"use client"

import { motion } from "framer-motion"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, BarChart3, ShoppingCart, Target } from "lucide-react"

export function ProductSearchLoading() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Loading Header */}
      <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="relative">
          <Search className="w-5 h-5 text-blue-600" />
          <motion.div
            className="absolute -inset-1 rounded-full border-2 border-blue-400 border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <div>
          <p className="font-medium text-blue-800 dark:text-blue-200">Finding Best Products</p>
          <p className="text-sm text-blue-600 dark:text-blue-400">Searching our marketplace for perfect matches...</p>
        </div>
      </div>
    </motion.div>
  )
}

export function ComparisonAnalysisLoading() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Loading Header */}
      <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
        <div className="relative">
          <BarChart3 className="w-5 h-5 text-green-600" />
          <motion.div
            className="absolute -inset-1 rounded-full border-2 border-green-400 border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <div>
          <p className="font-medium text-green-800 dark:text-green-200">Analyzing with AI Expertise</p>
          <p className="text-sm text-green-600 dark:text-green-400">Running comprehensive marketplace comparison...</p>
        </div>
      </div>

      {/* Analysis Skeleton */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border">
          <Skeleton className="h-6 w-48 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-4" />
          
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-xl p-4 border"
            >
              <Skeleton className="h-5 w-32 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-24" />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function ProcessingResultsLoading() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Loading Header */}
      <div className="flex items-center gap-3 p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
        <div className="relative">
          <ShoppingCart className="w-5 h-5 text-purple-600" />
          <motion.div
            className="absolute -inset-1 rounded-full border-2 border-purple-400 border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <div>
          <p className="font-medium text-purple-800 dark:text-purple-200">Processing Results</p>
          <p className="text-sm text-purple-600 dark:text-purple-400">Organizing and formatting your results...</p>
        </div>
      </div>

      {/* Processing Skeleton */}
      <div className="bg-scout-slate-700 p-4 rounded-lg border border-scout-slate-600">
        <Skeleton className="h-5 w-40 mb-4" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white dark:bg-slate-900 rounded-xl p-4 space-y-3 border"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-20" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
          <Skeleton className="h-9 w-full" />
        </motion.div>
      ))}
    </div>
  )
}

export function GenericToolLoading({ toolName }: { toolName: string }) {
  const getToolInfo = (name: string) => {
    switch (name) {
      case 'search_similar_products':
        return {
          icon: Search,
          title: "Finding Best Products",
          description: "Searching our marketplace for perfect matches...",
          color: "blue"
        }
      case 'submit_search_results':
        return {
          icon: ShoppingCart,
          title: "Processing Results",
          description: "Organizing and formatting your results...",
          color: "purple"
        }
      case 'analyze_product_comparison':
        return {
          icon: BarChart3,
          title: "Analyzing with AI Expertise",
          description: "Running comprehensive marketplace comparison...",
          color: "green"
        }
      case 'analyze_product_comparison_shipping':
        return {
          icon: BarChart3,
          title: "Analyzing Shipping & Delivery",
          description: "Running shipping-focused marketplace comparison...",
          color: "blue"
        }
      case 'optimization_selection':
        return {
          icon: Target,
          title: "Preparing Optimization Options",
          description: "Setting up your preference choices...",
          color: "blue"
        }
      default:
        return {
          icon: ShoppingCart,
          title: "Processing",
          description: "Working on your request...",
          color: "gray"
        }
    }
  }

  const { icon: Icon, title, description, color } = getToolInfo(toolName)
  
  const colorClasses = {
    blue: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200",
    green: "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200",
    purple: "bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200",
    gray: "bg-gray-50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-3 p-4 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]}`}
    >
      <div className="relative">
        <Icon className="w-5 h-5" />
        <motion.div
          className={`absolute -inset-1 rounded-full border-2 border-${color}-400 border-t-transparent`}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm opacity-80">{description}</p>
      </div>
    </motion.div>
  )
} 