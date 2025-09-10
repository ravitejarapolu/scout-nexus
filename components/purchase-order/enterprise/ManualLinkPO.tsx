import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Search, Link, FileText, Calendar, DollarSign, CheckCircle, ArrowLeft, Loader2 } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

interface SentPO {
  id: string
  number: string
  vendor: string
  date: string
  amount: number
  items: number
  propertyName: string
  status: "Sent"
}

// Generate dummy POs in "Sent" state for linking
const generateSentPOs = (): SentPO[] => {
  const vendors = [
    "Chadwell Supply",
  ]

  const properties = [
    "Downtown Office",
    "Warehouse A",
    "Retail Store #1",
    "Distribution Center",
    "Corporate HQ",
    "Store #2",
    "Manufacturing Plant",
    "Regional Office"
  ]

  // TODO: Replace this with actual API call to fetch POs in "Sent" state
  // const response = await fetch('/api/purchase-orders?status=sent')
  // const sentPOs = await response.json()
  
  const pos: SentPO[] = Array.from({ length: 15 }, (_, i) => ({
    id: `po-sent-${i + 1}`,
    number: `PO-${2025}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    vendor: vendors[Math.floor(Math.random() * vendors.length)],
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    amount: Math.floor(Math.random() * 5000) + 100,
    items: Math.floor(Math.random() * 15) + 1,
    propertyName: properties[Math.floor(Math.random() * properties.length)],
    status: "Sent"
  }))

  return pos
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

interface LinkPOModalProps {
  open: boolean
  onClose: () => void
  currentPO?: {
    id: string
    number: string
    vendor: string
    amount: string
  }
}

function LinkPOModal({ open, onClose, currentPO }: LinkPOModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sentPOs] = useState(() => generateSentPOs())
  const [selectedPOForComparison, setSelectedPOForComparison] = useState<SentPO | null>(null)
  const [acknowledgedDiscrepancies, setAcknowledgedDiscrepancies] = useState<Set<string>>(new Set())
  const [isLinking, setIsLinking] = useState(false)
  const [linkSuccess, setLinkSuccess] = useState(false)

  const filteredPOs = sentPOs.filter(po =>
    po.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.propertyName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Generate dummy line items for comparison - memoized to prevent changes on re-render
  const generateLineItems = useMemo(() => {
    const baseItems = [
      { id: "1", sku: "SKU001", description: "Plumbing Fixture Set", quantity: 5, price: 125.00 },
      { id: "2", sku: "SKU002", description: "Electrical Outlet Covers", quantity: 10, price: 15.50 },
      { id: "3", sku: "SKU003", description: "HVAC Filter Replacement", quantity: 3, price: 45.75 },
      { id: "4", sku: "SKU004", description: "Safety Equipment Kit", quantity: 2, price: 89.99 },
    ]

    return (poNumber: string) => {
      // Add some variation for sent PO to create discrepancies
      if (poNumber.startsWith("PO-2025-")) {
        // Use a simple hash of the PO number to create deterministic "randomness"
        const hash = poNumber.split('').reduce((a, b) => {
          a = ((a << 5) - a) + b.charCodeAt(0)
          return a & a
        }, 0)
        
        return baseItems.map((item, index) => ({
          ...item,
          quantity: Math.abs(hash + index) % 10 > 7 ? item.quantity - 1 : item.quantity, // Sometimes reduce quantity
          price: Math.abs(hash + index * 2) % 10 > 8 ? item.price * 1.1 : item.price, // Sometimes increase price
        }))
      }
      
      return baseItems
    }
  }, [])

  const currentPOLineItems = useMemo(() => 
    currentPO ? generateLineItems(currentPO.number) : [], 
    [currentPO, generateLineItems]
  )
  
  const selectedPOLineItems = useMemo(() => 
    selectedPOForComparison ? generateLineItems(selectedPOForComparison.number) : [], 
    [selectedPOForComparison, generateLineItems]
  )

  // Calculate discrepancies between current PO and selected PO
  const calculatedDiscrepancies = useMemo(() => {
    if (!selectedPOForComparison || !currentPO) return []

    const discrepancies: any[] = []

    currentPOLineItems.forEach((currentItem) => {
      const sentItem = selectedPOLineItems.find(item => item.sku === currentItem.sku)
      if (sentItem) {
        const roundedCurrentPrice = Math.round(currentItem.price * 100) / 100
        const roundedSentPrice = Math.round(sentItem.price * 100) / 100
        const roundedCurrentQty = Math.round(currentItem.quantity * 100) / 100
        const roundedSentQty = Math.round(sentItem.quantity * 100) / 100
        
        if (roundedCurrentPrice !== roundedSentPrice) {
          discrepancies.push({
            id: `li-${currentItem.sku}-price`,
            message: `Line Item '${currentItem.description}': Sent PO Price ${formatCurrency(roundedSentPrice)} is ${formatCurrency(Math.abs(roundedSentPrice - roundedCurrentPrice))} ${roundedSentPrice > roundedCurrentPrice ? "more" : "less"} than Current PO Price ${formatCurrency(roundedCurrentPrice)}.`,
            currentValue: roundedCurrentPrice,
            sentValue: roundedSentPrice,
            type: "lineItemPrice",
          })
        }
        if (roundedCurrentQty !== roundedSentQty) {
          discrepancies.push({
            id: `li-${currentItem.sku}-quantity`,
            message: `Line Item '${currentItem.description}': Sent PO Quantity ${roundedSentQty} is ${Math.abs(roundedSentQty - roundedCurrentQty)} ${roundedSentQty > roundedCurrentQty ? "more" : "less"} than Current PO Quantity ${roundedCurrentQty}.`,
            currentValue: roundedCurrentQty,
            sentValue: roundedSentQty,
            type: "lineItemQuantity",
          })
        }
        const currentExtension = Math.round((roundedCurrentPrice * roundedCurrentQty) * 100) / 100
        const sentExtension = Math.round((roundedSentPrice * roundedSentQty) * 100) / 100
        if (currentExtension !== sentExtension) {
          discrepancies.push({
            id: `li-${currentItem.sku}-extension`,
            message: `Line Item '${currentItem.description}': Sent PO Extension ${formatCurrency(sentExtension)} is ${formatCurrency(Math.abs(sentExtension - currentExtension))} ${sentExtension > currentExtension ? "more" : "less"} than Current PO Extension ${formatCurrency(currentExtension)}.`,
            currentValue: currentExtension,
            sentValue: sentExtension,
            type: "lineItemExtension",
          })
        }
      }
    })

    return discrepancies
  }, [selectedPOForComparison, currentPO, currentPOLineItems, selectedPOLineItems])

  const allDiscrepanciesAcknowledged = useMemo(() => {
    return calculatedDiscrepancies.length === 0 || acknowledgedDiscrepancies.size === calculatedDiscrepancies.length
  }, [acknowledgedDiscrepancies, calculatedDiscrepancies])

  const handleAcknowledgeDiscrepancy = (discrepancyId: string, checked: boolean) => {
    setAcknowledgedDiscrepancies((prev) => {
      const newSet = new Set(prev)
      if (checked) {
        newSet.add(discrepancyId)
      } else {
        newSet.delete(discrepancyId)
      }
      return newSet
    })
  }

  const handleLinkPO = (poId: string) => {
    const selectedPO = sentPOs.find(po => po.id === poId)
    if (selectedPO) {
      setSelectedPOForComparison(selectedPO)
      setAcknowledgedDiscrepancies(new Set())
    }
  }

  const handleConfirmLink = async () => {
    if (!allDiscrepanciesAcknowledged) return

    setIsLinking(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsLinking(false)
      setLinkSuccess(true)
      
      // TODO: Implement actual linking logic
      console.log(`Linking PO ${selectedPOForComparison?.id} to current PO ${currentPO?.id}`)
      
      // Auto-close modal after success animation
      setTimeout(() => {
        setLinkSuccess(false)
        setSelectedPOForComparison(null)
        setAcknowledgedDiscrepancies(new Set())
        onClose()
      }, 2000)
    }, 1500)
  }

  const handleBackToList = () => {
    setSelectedPOForComparison(null)
    setAcknowledgedDiscrepancies(new Set())
    setLinkSuccess(false)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            {selectedPOForComparison ? "Review PO Comparison" : "Link to Sent Purchase Order"}
          </DialogTitle>
          <DialogDescription>
            {selectedPOForComparison 
              ? `Comparing current PO ${currentPO?.number} with sent PO ${selectedPOForComparison.number}`
              : `Select a sent purchase order to link with current PO ${currentPO?.number}`
            }
          </DialogDescription>
        </DialogHeader>

        {linkSuccess ? (
          // Success State
          <div className="flex flex-col items-center justify-center py-12">
            <div className="bg-green-100 dark:bg-green-900/20 rounded-full p-4 mb-4">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-semibold text-green-700 dark:text-green-400 mb-2">
              Purchase Orders Linked Successfully!
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center">
              {currentPO?.number} has been linked to {selectedPOForComparison?.number}
            </p>
            <div className="w-full bg-green-200 dark:bg-green-800 rounded-full h-2 mt-4 overflow-hidden">
              <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
            </div>
          </div>
        ) : selectedPOForComparison ? (
          // Comparison View
          <div className="space-y-6 overflow-y-auto max-h-[70vh]">
            {/* Back button and PO info */}
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={handleBackToList}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to List
              </Button>
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                  <h4 className="font-medium text-blue-700 dark:text-blue-400">Current PO</h4>
                  <p className="text-sm">{currentPO?.number} - {currentPO?.vendor}</p>
                </div>
                <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded-lg">
                  <h4 className="font-medium text-green-700 dark:text-green-400">Sent PO</h4>
                  <p className="text-sm">{selectedPOForComparison.number} - {selectedPOForComparison.vendor}</p>
                </div>
              </div>
            </div>

            {/* Line Items Comparison Table */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Line Items Comparison</h3>
              <div className="overflow-x-auto border rounded-md">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-3 text-left font-medium">Description</th>
                      <th className="p-3 text-center font-medium">Current PO Qty</th>
                      <th className="p-3 text-center font-medium">Sent PO Qty</th>
                      <th className="p-3 text-right font-medium">Current PO Price</th>
                      <th className="p-3 text-right font-medium">Sent PO Price</th>
                      <th className="p-3 text-right font-medium">Current PO Ext.</th>
                      <th className="p-3 text-right font-medium">Sent PO Ext.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentPOLineItems.map((currentItem) => {
                      const sentItem = selectedPOLineItems.find(item => item.sku === currentItem.sku)
                      const currentExt = currentItem.quantity * currentItem.price
                      const sentExt = sentItem ? sentItem.quantity * sentItem.price : 0
                      const qtyDiff = sentItem && sentItem.quantity !== currentItem.quantity
                      const priceDiff = sentItem && sentItem.price !== currentItem.price
                      const extDiff = sentItem && sentExt !== currentExt

                      return (
                        <tr key={currentItem.id} className="border-b last:border-b-0 hover:bg-muted/50">
                          <td className="p-3">{currentItem.description}</td>
                          <td className="p-3 text-center">{currentItem.quantity}</td>
                          <td className={`p-3 text-center ${qtyDiff ? "font-bold text-orange-600" : ""}`}>
                            {sentItem ? sentItem.quantity : "-"}
                          </td>
                          <td className="p-3 text-right">{formatCurrency(currentItem.price)}</td>
                          <td className={`p-3 text-right ${priceDiff ? "font-bold text-orange-600" : ""}`}>
                            {sentItem ? formatCurrency(sentItem.price) : "-"}
                          </td>
                          <td className="p-3 text-right">{formatCurrency(currentExt)}</td>
                          <td className={`p-3 text-right ${extDiff ? "font-bold text-orange-600" : ""}`}>
                            {sentItem ? formatCurrency(sentExt) : "-"}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Discrepancy Acknowledgement */}
            {calculatedDiscrepancies.length > 0 && (
              <div className="p-4 border border-orange-300 bg-orange-50 dark:bg-orange-950/20 rounded-md">
                <h3 className="text-md font-semibold text-orange-700 dark:text-orange-400 mb-3">
                  Acknowledge Discrepancies:
                </h3>
                <div className="space-y-3">
                  {calculatedDiscrepancies.map((disc) => (
                    <div key={disc.id} className="flex items-start gap-3">
                      <Checkbox
                        id={`disc-${disc.id}`}
                        checked={acknowledgedDiscrepancies.has(disc.id)}
                        onCheckedChange={(checked) => handleAcknowledgeDiscrepancy(disc.id, !!checked)}
                        className="mt-1"
                      />
                      <label htmlFor={`disc-${disc.id}`} className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                        {disc.message}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={handleBackToList}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirmLink}
                disabled={!allDiscrepanciesAcknowledged || isLinking}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isLinking ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Linking...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm Link
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          // PO Selection View
          <>
            {currentPO && (
              <div className="bg-muted/50 p-4 rounded-lg mb-4">
                <h3 className="font-semibold mb-2">Linking from:</h3>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    <span className="font-medium">{currentPO.number}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{currentPO.vendor}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    <span>{currentPO.amount}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Available Sent Purchase Orders</h3>
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search POs by number, vendor, or property..."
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
                        <TableHead>PO Number</TableHead>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Property</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPOs.map((po) => (
                        <TableRow key={po.id}>
                          <TableCell>
                            <div className="font-medium">{po.number}</div>
                          </TableCell>
                          <TableCell>{po.vendor}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {po.propertyName}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {formatDate(po.date)}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(po.amount)}
                          </TableCell>
                          <TableCell>{po.items}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleLinkPO(po.id)}
                              className="w-full"
                            >
                              Compare
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {filteredPOs.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No sent purchase orders found matching your search criteria.</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function ManualLinkPO({ poList }: { poList: any[] }) {
  const [search, setSearch] = useState("")
  const [linkModalOpen, setLinkModalOpen] = useState(false)
  const [selectedPO, setSelectedPO] = useState<any>(null)

  const filtered = poList.filter(po =>
    po.number.toLowerCase().includes(search.toLowerCase()) ||
    po.vendor.toLowerCase().includes(search.toLowerCase())
  )

  const handleLinkClick = (po: any) => {
    setSelectedPO(po)
    setLinkModalOpen(true)
  }

  return (
    <>
      <div className="mt-8 bg-white dark:bg-background border border-gray-200 dark:border-none rounded-lg p-4">
        <div className="font-semibold text-yellow-800 mb-2">No Match Found</div>
        <div className="mb-2 text-sm text-gray-700">Couldn't automatically match your PO. Please select the correct PO below to link manually.</div>
        <div className="sticky top-0 z-10 bg-white dark:bg-background pb-2">
          <Input
            placeholder="Search by PO number or vendor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="mb-3 max-w-xs"
          />
        </div>
        <div className="h-96 max-h-96 overflow-y-auto pr-2 border rounded-lg bg-background dark:bg-gray-900/30 p-2">
          <div className="space-y-2">
            {filtered.map(po => (
              <div
                key={po.id}
                className="flex items-center p-4 rounded-lg transition-colors group select-none w-full bg-background border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30 hover:bg-gray-50 dark:hover:bg-gray-900/50"
              >
                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-1">
                    <h4 className="font-bold text-gray-900 dark:text-gray-100 text-base">
                      {po.number}
                    </h4>
                    <Badge 
                      variant="secondary" 
                      className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 text-xs font-medium rounded-full"
                    >
                      {po.propertyName || po.property || 'No Property'}
                    </Badge>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                      {po.vendor}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {po.dateCreated}
                    </div>
                  </div>
                </div>
                {/* Amount (mocked for demo) */}
                <div className="text-right mr-4">
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                    {po.amount || "$1,000.00"}
                  </div>
                </div>
                {/* Link Button */}
                <Button size="sm" className="ml-2" onClick={() => handleLinkClick(po)}>
                  Link to PO
                </Button>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center text-gray-500 py-8">No POs found.</div>
            )}
          </div>
        </div>
      </div>

      <LinkPOModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        currentPO={selectedPO}
      />
    </>
  )
} 