"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter } from "next/navigation"
import { useCallback, useState, useMemo } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useSettings } from "@/contexts/settings-context"
import { CalendarDays, Download, CheckCircle, AlertTriangle } from "lucide-react"
import { InvoiceOverviewCards, InvoiceMatchingTable, InvoiceSearchAndActions } from "@/components/invoices"

// Sample invoice data
const generateSampleInvoices = (threshold: number = 85) => {
  const vendors = ["Chadwell Supply"]
  const invoices = []
  
  for (let i = 1; i <= 20; i++) {
    const vendor = vendors[Math.floor(Math.random() * vendors.length)]
    const amount = Math.floor(Math.random() * 9000) + 1000 // 1k to 10k cents
    const savings = Math.floor(amount * (0.05 + Math.random() * 0.15)) // 5-20% savings
    const confidence = Math.floor(Math.random() * 40) + 60 // 60-100% confidence
    const isMatched = confidence >= threshold // Auto-matched if above threshold
    
    invoices.push({
      id: `inv-${i.toString().padStart(4, '0')}`,
      poNumber: `PO-01-2025-${(i + 34).toString().padStart(6, '0')}`,
      vendor: vendor,
      date: new Date(2025, 5, Math.floor(Math.random() * 28) + 1, Math.floor(Math.random() * 12) + 9, Math.floor(Math.random() * 60)).toISOString(),
      amount: amount,
      savings: savings,
      matchStatus: isMatched ? ("Auto Matched" as const) : ("Needs Review" as const),
      confidence: confidence,
      alias: isMatched ? "Alias AI Goodsoft" : undefined,
    })
  }
  
  return invoices
}

export default function InvoicesPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tabParam = searchParams.get("tab")
  const tabValue = tabParam || "matched"
  const { isPublicViewActive } = useAuth()
  const { settings } = useSettings()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [isAIMatching, setIsAIMatching] = useState(false)
  const [aiGeneratedInvoices, setAiGeneratedInvoices] = useState<any[]>([])
  const pageSize = 10
  
  const threshold = settings.invoiceMatchThreshold
  
  const baseInvoices = useMemo(() => generateSampleInvoices(threshold), [threshold])
  
  const allInvoices = useMemo(() => {
    return [...baseInvoices, ...aiGeneratedInvoices]
  }, [baseInvoices, aiGeneratedInvoices])
  
  const handleTabChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(Array.from(searchParams.entries()))
      params.set("tab", value)
      router.replace(`?${params.toString()}`)
      setCurrentPage(1) // Reset to first page when changing tabs
    },
    [router, searchParams]
  )

  const handleExportData = () => {
    console.log("Exporting invoice data...")
  }

  const generateAIMatchedInvoices = (matchedCount: number = 30, unmatchedCount: number = 2) => {
    const vendors = [
      "Chadwell Supply"
    ]
    
    const invoices = []
    const currentInvoiceCount = baseInvoices.length + aiGeneratedInvoices.length
    
    // Generate matched invoices
    for (let i = 1; i <= matchedCount; i++) {
      const vendor = vendors[Math.floor(Math.random() * vendors.length)]
      const amount = Math.floor(Math.random() * 8000) + 1500 // 1.5k to 9.5k cents
      const savings = Math.floor(amount * (0.08 + Math.random() * 0.12)) // 8-20% savings
      const confidence = Math.floor(Math.random() * 15) + 85 // 85-100% confidence (all high confidence)
      
      invoices.push({
        id: `ai-inv-${(currentInvoiceCount + i).toString().padStart(4, '0')}`,
        poNumber: `PO-01-2025-${(currentInvoiceCount + i + 100).toString().padStart(6, '0')}`,
        vendor: vendor,
        date: new Date(2025, 5, Math.floor(Math.random() * 28) + 1, Math.floor(Math.random() * 12) + 9, Math.floor(Math.random() * 60)).toISOString(),
        amount: amount,
        savings: savings,
        matchStatus: "Auto Matched" as const,
        confidence: confidence,
        alias: "Alias AI Goodsoft",
      })
    }
    
    // Generate unmatched invoices
    for (let i = 1; i <= unmatchedCount; i++) {
      const vendor = vendors[Math.floor(Math.random() * vendors.length)]
      const amount = Math.floor(Math.random() * 8000) + 1500 // 1.5k to 9.5k cents
      const savings = Math.floor(amount * (0.08 + Math.random() * 0.12)) // 8-20% savings
      
      invoices.push({
        id: `ai-inv-${(currentInvoiceCount + matchedCount + i).toString().padStart(4, '0')}`,
        poNumber: `PO-01-2025-${(currentInvoiceCount + matchedCount + i + 100).toString().padStart(6, '0')}`,
        vendor: vendor,
        date: new Date(2025, 5, Math.floor(Math.random() * 28) + 1, Math.floor(Math.random() * 12) + 9, Math.floor(Math.random() * 60)).toISOString(),
        amount: amount,
        savings: savings,
        matchStatus: "Needs Review" as const,
        confidence: 0, // No confidence score for unmatched invoices
        alias: undefined, // No alias for unmatched invoices
      })
    }
    
    return invoices
  }

  const handleAIMatch = async () => {
    setIsAIMatching(true)
    
    // Simulate AI processing time - total duration matches step timing (8 seconds)
    await new Promise(resolve => setTimeout(resolve, 8000))
    
    // Generate 30 new matched invoices and 2 unmatched invoices
    const newInvoices = generateAIMatchedInvoices(30, 2)
    setAiGeneratedInvoices(prev => [...prev, ...newInvoices])
    
    setIsAIMatching(false)
    
    // Auto-switch to matched tab to show results
    const params = new URLSearchParams(Array.from(searchParams.entries()))
    params.set("tab", "matched")
    router.replace(`?${params.toString()}`)
  }

  const handleManualLink = () => {
    console.log("Opening Manual Link dialog...")
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Filter invoices based on current tab and search term
  const filteredInvoices = useMemo(() => {
    let filtered = allInvoices
    
    // Filter by tab
    if (tabValue === "matched") {
      filtered = filtered.filter(invoice => invoice.matchStatus === "Auto Matched")
    } else if (tabValue === "unmatched") {
      filtered = filtered.filter(invoice => invoice.matchStatus === "Needs Review")
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(invoice => 
        invoice.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    return filtered
  }, [allInvoices, tabValue, searchTerm])

  // Paginate the filtered invoices
  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredInvoices.slice(startIndex, endIndex)
  }, [filteredInvoices, currentPage, pageSize])

  // Calculate stats for overview cards
  const stats = useMemo(() => {
    const totalInvoices = allInvoices.length
    const autoMatched = allInvoices.filter(inv => inv.matchStatus === "Auto Matched").length
    const needsReview = allInvoices.filter(inv => inv.matchStatus === "Needs Review").length
    const matchPercentage = Math.round((autoMatched / totalInvoices) * 100)
    
    return {
      totalInvoices,
      autoMatched,
      needsReview,
      matchPercentage
    }
  }, [allInvoices])

  const matchedCount = allInvoices.filter(inv => inv.matchStatus === "Auto Matched").length
  const unmatchedCount = allInvoices.filter(inv => inv.matchStatus === "Needs Review").length

  return (
    <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8 pt-4 sm:pt-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100">Invoice Matching Center</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">
            Intelligent matching between invoices and purchase orders
            <span className="block sm:inline text-xs sm:text-sm text-blue-600 dark:text-blue-400 sm:ml-2 mt-1 sm:mt-0">
              (Threshold: {threshold}% - configure in Settings)
            </span>
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            <CalendarDays className="h-4 w-4" />
            Last 30 Days
          </div>
          <Button onClick={handleExportData} variant="outline" className="w-full sm:w-auto">
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Export Report</span>
            <span className="sm:hidden">Export</span>
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <InvoiceOverviewCards stats={stats} isAIMatching={isAIMatching} />

      <Tabs value={tabValue} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="matched" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Matched Invoices</span>
            <span className="sm:hidden">Matched</span>
            <Badge variant="outline" className="bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 ml-1 sm:ml-2 text-xs">{matchedCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="unmatched" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            <span className="hidden sm:inline">Needs Review</span>
            <span className="sm:hidden">Review</span>
            <Badge variant="outline" className="bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 ml-1 sm:ml-2 text-xs">{unmatchedCount}</Badge>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="matched" className="space-y-4 sm:space-y-6">
          <InvoiceSearchAndActions
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onAIMatch={handleAIMatch}
            onManualLink={handleManualLink}
            isAIMatching={isAIMatching}
          />
          <InvoiceMatchingTable
            data={paginatedInvoices}
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={filteredInvoices.length}
            onPageChange={handlePageChange}
            isAIMatching={isAIMatching}
          />
        </TabsContent>
        
        <TabsContent value="unmatched" className="space-y-4 sm:space-y-6">
          <InvoiceSearchAndActions
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onAIMatch={handleAIMatch}
            onManualLink={handleManualLink}
            isAIMatching={isAIMatching}
          />
          <InvoiceMatchingTable
            data={paginatedInvoices}
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={filteredInvoices.length}
            onPageChange={handlePageChange}
            isAIMatching={isAIMatching}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
