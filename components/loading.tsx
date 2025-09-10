"use client"

import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingProps {
  message?: string
  size?: "sm" | "md" | "lg"
  fullScreen?: boolean
  className?: string
}

export function Loading({ 
  message, 
  size = "md", 
  fullScreen = false, 
  className 
}: LoadingProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6", 
    lg: "h-8 w-8"
  }

  const containerClasses = fullScreen 
    ? "min-h-screen flex flex-col items-center justify-center"
    : "flex items-center justify-center py-8"

  return (
    <div className={cn(containerClasses, className)}>
      <div className="flex flex-col items-center space-y-3">
        <Loader2 className={cn("animate-spin text-primary", sizeClasses[size])} />
        {message && (
          <span className="text-sm text-muted-foreground">{message}</span>
        )}
      </div>
    </div>
  )
}

// Convenience components for common use cases
export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return <Loader2 className={cn("animate-spin text-primary", 
    size === "sm" ? "h-4 w-4" : 
    size === "md" ? "h-6 w-6" : 
    "h-8 w-8"
  )} />
}

export function PageLoading({ message = "Loading..." }: { message?: string }) {
  return <Loading message={message} size="lg" fullScreen />
}

export function InlineLoading({ message }: { message?: string }) {
  return <Loading message={message} size="sm" />
} 