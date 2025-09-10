"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Sparkles, Link, Loader2 } from "lucide-react"

interface InvoiceSearchAndActionsProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  onAIMatch: () => void
  onManualLink: () => void
  isAIMatching?: boolean
}

export function InvoiceSearchAndActions({
  searchTerm,
  onSearchChange,
  onAIMatch,
  onManualLink,
  isAIMatching = false
}: InvoiceSearchAndActionsProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search by Invoice ID, PO Number, or Vendor..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>
      <Button
        onClick={onAIMatch}
        disabled={isAIMatching}
        className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
      >
        {isAIMatching ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            AI Match
          </>
        )}
      </Button>
    </div>
  )
} 