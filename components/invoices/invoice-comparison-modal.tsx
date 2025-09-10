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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, AlertTriangle, FileText, Receipt, Link } from "lucide-react"

interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
  glCode?: string
}

interface FinancialSummary {
  subtotal: number
  tax: number
  grandTotal: number
}

interface POData {
  poNumber: string
  vendor: string
  lineItems: LineItem[]
  financial: FinancialSummary
}

interface InvoiceData {
  invoiceNumber: string
  vendor: string
  lineItems: LineItem[]
  financial: FinancialSummary
}

interface InvoiceComparisonModalProps {
  open: boolean
  onClose: () => void
  onConfirmLink: () => void
  poData?: POData
  invoiceData?: InvoiceData
}

// Generate dummy PO data
const generatePOData = (poNumber: string): POData => {
  const lineItems: LineItem[] = [
    {
      id: "po-1",
      description: "Industrial Pipes - 2 inch diameter",
      quantity: 25,
      unitPrice: 45.99,
      total: 1149.75,
      glCode: "MAINT-001"
    },
    {
      id: "po-2", 
      description: "Pipe Fittings - Elbow joints",
      quantity: 50,
      unitPrice: 12.50,
      total: 625.00,
      glCode: "MAINT-002"
    },
    {
      id: "po-3",
      description: "Pipe Insulation - 6ft sections",
      quantity: 15,
      unitPrice: 28.75,
      total: 431.25,
      glCode: "MAINT-003"
    }
  ]

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0)
  const tax = subtotal * 0.08 // 8% tax
  const grandTotal = subtotal + tax

  return {
    poNumber,
    vendor: "Chadwell Supply",
    lineItems,
    financial: {
      subtotal,
      tax,
      grandTotal
    }
  }
}

// Generate dummy Invoice data
const generateInvoiceData = (invoiceNumber: string): InvoiceData => {
  const lineItems: LineItem[] = [
    {
      id: "inv-1",
      description: "Industrial Pipes - 2 inch diameter",
      quantity: 25,
      unitPrice: 47.99, // Slightly different price
      total: 1199.75,
      glCode: "MAINT-001"
    },
    {
      id: "inv-2",
      description: "Pipe Fittings - Elbow joints", 
      quantity: 48, // Different quantity
      unitPrice: 12.50,
      total: 600.00,
      glCode: "MAINT-002"
    },
    {
      id: "inv-3",
      description: "Pipe Insulation - 6ft sections",
      quantity: 15,
      unitPrice: 28.75,
      total: 431.25,
      glCode: "MAINT-003"
    },
    {
      id: "inv-4",
      description: "Installation Hardware Kit", // Extra item
      quantity: 1,
      unitPrice: 89.99,
      total: 89.99,
      glCode: "MAINT-004"
    }
  ]

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0)
  const tax = subtotal * 0.085 // 8.5% tax (different rate)
  const grandTotal = subtotal + tax

  return {
    invoiceNumber,
    vendor: "Chadwell Supply", 
    lineItems,
    financial: {
      subtotal,
      tax,
      grandTotal
    }
  }
}

export function InvoiceComparisonModal({ 
  open, 
  onClose, 
  onConfirmLink,
  poData: propPOData,
  invoiceData: propInvoiceData 
}: InvoiceComparisonModalProps) {
  const [activeTab, setActiveTab] = useState("line-items")
  
  // Use provided data or generate dummy data
  const poData = propPOData || generatePOData("PO-2025-1001")
  const invoiceData = propInvoiceData || generateInvoiceData("INV-2025-1234")

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(amount)
  }

  const getDifferenceStatus = (poValue: any, invoiceValue: any) => {
    if (poValue === invoiceValue) {
      return { status: "match", icon: CheckCircle, color: "text-green-600" }
    }
    return { status: "different", icon: AlertTriangle, color: "text-amber-600" }
  }

  const getFinancialDifference = (poAmount: number, invoiceAmount: number) => {
    const difference = invoiceAmount - poAmount
    const isMatch = Math.abs(difference) < 0.01
    
    if (isMatch) {
      return { 
        status: "match", 
        icon: CheckCircle, 
        color: "text-green-600",
        text: "Match"
      }
    }
    
    return {
      status: "different",
      icon: AlertTriangle,
      color: "text-amber-600", 
      text: difference > 0 ? `+${formatCurrency(difference)}` : formatCurrency(difference)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Link Invoice Confirmation
          </DialogTitle>
          <DialogDescription>
            Review the comparison between PO {poData.poNumber} and Invoice {invoiceData.invoiceNumber} before confirming the link.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-4 mb-4">
          <Card className="flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Purchase Order
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <div className="font-medium">{poData.poNumber}</div>
                <div className="text-muted-foreground">{poData.vendor}</div>
                <div className="font-medium text-lg">
                  {formatCurrency(poData.financial.grandTotal)}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Invoice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <div className="font-medium">{invoiceData.invoiceNumber}</div>
                <div className="text-muted-foreground">{invoiceData.vendor}</div>
                <div className="font-medium text-lg">
                  {formatCurrency(invoiceData.financial.grandTotal)}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="financial">Financial Summary</TabsTrigger>
            <TabsTrigger value="line-items">Line Items Comparison</TabsTrigger>
          </TabsList>

          <TabsContent value="line-items" className="mt-4 space-y-4 overflow-y-auto max-h-96">
            <div className="grid grid-cols-2 gap-4">
              {/* PO Line Items */}
              <div>
                <h3 className="font-semibold mb-2 text-sm">Purchase Order Items</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Description</TableHead>
                      <TableHead className="text-xs w-16">Qty</TableHead>
                      <TableHead className="text-xs w-20">Unit Price</TableHead>
                      <TableHead className="text-xs w-20">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {poData.lineItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="text-xs">
                          <div className="font-medium">{item.description}</div>
                          {item.glCode && (
                            <div className="text-muted-foreground">{item.glCode}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs">{item.quantity}</TableCell>
                        <TableCell className="text-xs">{formatCurrency(item.unitPrice)}</TableCell>
                        <TableCell className="text-xs font-medium">{formatCurrency(item.total)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Invoice Line Items */}
              <div>
                <h3 className="font-semibold mb-2 text-sm">Invoice Items</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Description</TableHead>
                      <TableHead className="text-xs w-16">Qty</TableHead>
                      <TableHead className="text-xs w-20">Unit Price</TableHead>
                      <TableHead className="text-xs w-20">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoiceData.lineItems.map((item) => {
                      const matchingPOItem = poData.lineItems.find(poItem => 
                        poItem.description === item.description
                      )
                      const isNewItem = !matchingPOItem
                      const hasQuantityDiff = matchingPOItem && matchingPOItem.quantity !== item.quantity
                      const hasPriceDiff = matchingPOItem && matchingPOItem.unitPrice !== item.unitPrice

                      return (
                        <TableRow key={item.id} className={isNewItem ? "bg-amber-50 dark:bg-amber-950/20" : ""}>
                          <TableCell className="text-xs">
                            <div className="flex items-center gap-1">
                              <div className="font-medium">{item.description}</div>
                              {isNewItem && (
                                <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800">
                                  New
                                </Badge>
                              )}
                            </div>
                            {item.glCode && (
                              <div className="text-muted-foreground">{item.glCode}</div>
                            )}
                          </TableCell>
                          <TableCell className={`text-xs ${hasQuantityDiff ? "text-amber-600 font-medium" : ""}`}>
                            {item.quantity}
                          </TableCell>
                          <TableCell className={`text-xs ${hasPriceDiff ? "text-amber-600 font-medium" : ""}`}>
                            {formatCurrency(item.unitPrice)}
                          </TableCell>
                          <TableCell className="text-xs font-medium">{formatCurrency(item.total)}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="financial" className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-6">
              {/* PO Financial Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Purchase Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(poData.financial.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Tax:</span>
                    <span className="font-medium">{formatCurrency(poData.financial.tax)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between">
                      <span className="font-medium">Grand Total:</span>
                      <span className="font-bold text-lg">{formatCurrency(poData.financial.grandTotal)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Invoice Financial Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Invoice Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Subtotal:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatCurrency(invoiceData.financial.subtotal)}</span>
                      {(() => {
                        const diff = getFinancialDifference(poData.financial.subtotal, invoiceData.financial.subtotal)
                        const Icon = diff.icon
                        return (
                          <div className="flex items-center gap-1">
                            <Icon className={`h-4 w-4 ${diff.color}`} />
                            <span className={`text-xs ${diff.color}`}>{diff.text}</span>
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tax:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatCurrency(invoiceData.financial.tax)}</span>
                      {(() => {
                        const diff = getFinancialDifference(poData.financial.tax, invoiceData.financial.tax)
                        const Icon = diff.icon
                        return (
                          <div className="flex items-center gap-1">
                            <Icon className={`h-4 w-4 ${diff.color}`} />
                            <span className={`text-xs ${diff.color}`}>{diff.text}</span>
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Grand Total:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{formatCurrency(invoiceData.financial.grandTotal)}</span>
                        {(() => {
                          const diff = getFinancialDifference(poData.financial.grandTotal, invoiceData.financial.grandTotal)
                          const Icon = diff.icon
                          return (
                            <div className="flex items-center gap-1">
                              <Icon className={`h-4 w-4 ${diff.color}`} />
                              <span className={`text-xs font-medium ${diff.color}`}>{diff.text}</span>
                            </div>
                          )
                        })()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Summary of Differences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Summary of Differences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Invoice includes 1 additional item not in PO</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Price differences on 1 item</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Quantity differences on 1 item</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Tax rate difference: PO 8.0% vs Invoice 8.5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertTriangle className="h-4 w-4" />
            <span>Review differences before confirming the link</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onConfirmLink} className="bg-emerald-600 hover:bg-emerald-700">
              Confirm Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 