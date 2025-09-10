"use client"

import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Link, FileText, Calendar, DollarSign } from "lucide-react"
import { InvoiceComparisonModal } from "./invoice-comparison-modal"

interface AvailableInvoice {
  id: string
  invoiceNumber: string
  vendor: string
  date: string
  amount: number
  items: number
  description: string
  status: "Available" | "Top Match"
}

interface ManualLinkModalProps {
  open: boolean
  onClose: () => void
  currentInvoice?: {
    poNumber: string
    vendor: string
    amount: number
  }
}

// Generate dummy invoices for manual linking
const generateDummyInvoices = (vendorName?: string): AvailableInvoice[] => {
  const vendors = [
    "Chadwell Supply",
  ]

  const descriptions = [
    "Plumbing supplies and fixtures",
    "Electrical components and tools",
    "Office supplies and equipment",
    "Maintenance and cleaning supplies",
    "Safety equipment and gear",
    "Hardware and fasteners",
    "HVAC parts and materials",
    "Landscaping and outdoor supplies"
  ]

  const invoices: AvailableInvoice[] = Array.from({ length: 12 }, (_, i) => ({
    id: `inv-${i + 1}`,
    invoiceNumber: `INV-${2025}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    vendor: vendorName || vendors[Math.floor(Math.random() * vendors.length)],
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    amount: Math.floor(Math.random() * 5000) + 100,
    items: Math.floor(Math.random() * 15) + 1,
    description: descriptions[Math.floor(Math.random() * descriptions.length)],
    status: "Available"
  }))

  // Mark the first invoice as "Top Match"
  if (invoices.length > 0) {
    invoices[0].status = "Top Match"
  }

  return invoices
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount)
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric"
  })
}

export function ManualLinkModal({ open, onClose, currentInvoice }: ManualLinkModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null)
  const [availableInvoices] = useState(() => generateDummyInvoices(currentInvoice?.vendor))
  const [comparisonModalOpen, setComparisonModalOpen] = useState(false)
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<AvailableInvoice | null>(null)

  const topMatchInvoices = availableInvoices.filter(invoice => invoice.status === "Top Match")
  const regularInvoices = availableInvoices.filter(invoice => invoice.status === "Available")

  const filteredRegularInvoices = regularInvoices.filter(invoice =>
    invoice.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    formatDate(invoice.date).toLowerCase().includes(searchTerm.toLowerCase()) ||
    formatCurrency(invoice.amount).toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleLinkInvoice = (invoiceId: string) => {
    const invoice = availableInvoices.find(inv => inv.id === invoiceId)
    if (invoice) {
      setSelectedInvoiceData(invoice)
      setComparisonModalOpen(true)
    }
  }

  const handleConfirmLink = () => {
    // Here you would implement the actual linking logic
    console.log(`Linking invoice ${selectedInvoiceData?.id} to PO ${currentInvoice?.poNumber}`)
    
    // Close both modals
    setComparisonModalOpen(false)
    onClose()
    
    // You might want to show a success message or refresh the data
    // toast.success("Invoice linked successfully!")
  }

  const handleCloseComparison = () => {
    setComparisonModalOpen(false)
    setSelectedInvoiceData(null)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link className="h-5 w-5" />
              Manual Link Invoice
            </DialogTitle>
            <DialogDescription>
              Select an available invoice to link with PO {currentInvoice?.poNumber}
            </DialogDescription>
          </DialogHeader>

          {currentInvoice && (
            <div className="bg-muted/50 p-4 rounded-lg mb-4">
              <h3 className="font-semibold mb-2">Linking to:</h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  <span className="font-medium">{currentInvoice.poNumber}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>{currentInvoice.vendor}</span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  <span>{formatCurrency(currentInvoice.amount)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* Top Match Section */}
            {topMatchInvoices.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm text-emerald-700 dark:text-emerald-300">Best Match</h3>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900 dark:text-emerald-200 dark:border-emerald-800">
                    Recommended
                  </Badge>
                </div>
                {topMatchInvoices.map((invoice) => (
                  <div key={invoice.id} className="border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 grid grid-cols-4 gap-4">
                        <div>
                          <div className="font-medium">{invoice.invoiceNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            {invoice.vendor}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Date</div>
                          <div className="font-medium">{new Date(invoice.date).toLocaleDateString()}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Total</div>
                          <div className="font-medium">
                            {new Intl.NumberFormat("en-US", { 
                              style: "currency", 
                              currency: "USD" 
                            }).format(invoice.amount)}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Items</div>
                          <div className="font-medium">{invoice.items}</div>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleLinkInvoice(invoice.id)}
                        className="ml-4 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Link Best Match
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Search and Other Invoices */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Other Available Invoices</h3>
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search invoices by vendor, date, or amount..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegularInvoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{invoice.invoiceNumber}</div>
                              <div className="text-sm text-muted-foreground">
                                {invoice.vendor}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {new Date(invoice.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {new Intl.NumberFormat("en-US", { 
                              style: "currency", 
                              currency: "USD" 
                            }).format(invoice.amount)}
                          </TableCell>
                          <TableCell>{invoice.items}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleLinkInvoice(invoice.id)}
                              className="w-full"
                            >
                              Link
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {filteredRegularInvoices.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No available invoices found matching your search criteria.</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <InvoiceComparisonModal
        open={comparisonModalOpen}
        onClose={handleCloseComparison}
        onConfirmLink={handleConfirmLink}
        // You can pass actual PO and invoice data here when available
      />
    </>
  )
} 