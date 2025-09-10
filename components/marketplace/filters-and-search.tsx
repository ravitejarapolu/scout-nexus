"use client"

import type React from "react"
import { Search, Barcode, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useFilters } from "@/hooks/use-filters"
import { useState, useEffect, useRef } from "react"

interface FiltersAndSearchProps {
  showPOWidget: boolean
  setShowPOWidget: (show: boolean) => void
  itemCount: number
}

interface SearchResult {
  type: 'product' | 'category' | 'vendor'
  id?: string
  sku?: string
  name: string
  price?: number
  category?: string
  vendor?: string
  brand?: string
  image?: string
  rating?: number
  shippingInfo?: string
  value?: string
}

export function FiltersAndSearch({ showPOWidget, setShowPOWidget, itemCount }: FiltersAndSearchProps) {
  const {
    inputSearchTerm,
    setInputSearchTerm,
    executeSearch,
    isSearching,
  } = useFilters()

  const [results, setResults] = useState<SearchResult[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Debounce search for autocomplete
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputSearchTerm.trim() && inputSearchTerm.length >= 2) {
        performAutocomplete(inputSearchTerm)
      } else {
        setResults([])
        setSuggestions([])
        setShowDropdown(false)
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [inputSearchTerm])

  // Handle clicks outside dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const performAutocomplete = async (query: string) => {
    setIsLoadingSuggestions(true)
    try {
      const response = await fetch(`/api/marketplace/search?q=${encodeURIComponent(query)}&limit=8`)
      const data = await response.json()
      
      if (data.success) {
        setResults(data.results)
        setSuggestions(data.suggestions)
        setShowDropdown(true)
        setSelectedIndex(-1)
      }
    } catch (error) {
      console.error('Autocomplete error:', error)
    } finally {
      setIsLoadingSuggestions(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => 
        prev < results.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleResultSelect(results[selectedIndex])
      } else if (inputSearchTerm.trim()) {
        executeSearch()
        setShowDropdown(false)
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
      setSelectedIndex(-1)
    }
  }

  const handleResultSelect = (result: SearchResult) => {
    setInputSearchTerm(result.name)
    setShowDropdown(false)
    setSelectedIndex(-1)
    
    // Execute search with the selected result
    setTimeout(() => {
      executeSearch()
    }, 100)
  }

  const clearSearch = () => {
    setInputSearchTerm("")
    setResults([])
    setSuggestions([])
    setShowDropdown(false)
    setSelectedIndex(-1)
    inputRef.current?.focus()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { 
      style: "currency", 
      currency: "USD" 
    }).format(amount / 100)
  }

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'product':
        return '🛍️'
      case 'category':
        return '📂'
      case 'vendor':
        return '🏢'
      default:
        return '🔍'
    }
  }

  return (
    <div className="mt-4 mb-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg shadow">
      {/* Search Bar and Buttons */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-grow w-full md:w-auto" ref={searchRef}>
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search by model, brand, SKU..."
            className="w-full pl-10 pr-12 py-2.5 bg-white dark:bg-slate-900 shadow-sm rounded-md border dark:border-none border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            value={inputSearchTerm}
            onChange={(e) => setInputSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (results.length > 0 || suggestions.length > 0) {
                setShowDropdown(true)
              }
            }}
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
          
          {/* Clear button */}
          {inputSearchTerm && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSearch}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-gray-100"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        <Button
          className="w-full md:w-auto px-5 py-2.5 hover:bg-[#1E3A8A] bg-[#1E3A8A] text-white rounded-md flex items-center justify-center gap-2 text-sm"
          onClick={executeSearch}
          disabled={isSearching}
        >
          {isSearching ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Searching...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Search</span>
            </>
          )}
        </Button>
        <Button
          variant="outline"
          className="w-full md:w-auto px-4 py-2.5 bg-white dark:bg-slate-900 rounded-md border dark:border-none border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-center gap-2 text-sm"
        >
          <Barcode className="h-4 w-4 text-gray-600 dark:text-white" />
          <span>Scan SKU</span>
        </Button>
      </div>

      {/* Autocomplete Dropdown */}
    </div>
  )
}
