"use client"

import { Loader2 } from "lucide-react"
import { Logo } from "./logo"

interface AuthLoadingProps {
  message?: string
}

export function AuthLoading({ message = "Loading..." }: AuthLoadingProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center">
      <div className="flex flex-col items-center space-y-6">
        {/* Scout Logo */}
        <div className="mb-4">
          <Logo />
        </div>
        
        {/* Loading Spinner */}
        <div className="flex items-center space-x-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-lg font-medium text-foreground">{message}</span>
        </div>
        
        {/* Additional branding text */}
        <p className="text-sm text-muted-foreground">
          Scout Marketplace
        </p>
      </div>
    </div>
  )
} 