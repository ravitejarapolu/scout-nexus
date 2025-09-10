"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquareWarning, Sparkles, AlertCircle, Edit3, Eye } from "lucide-react"
import { Markdown } from "@/components/ai-search/markdown"
import dynamic from "next/dynamic"
import "@uiw/react-md-editor/markdown-editor.css"

// Dynamic import for MDEditor to avoid SSR issues
const MDEditor = dynamic(
  () => import("@uiw/react-md-editor").then((mod) => mod.default),
  { ssr: false }
)

// Custom styles for MDEditor theme compatibility
const mdEditorStyles = `
  .w-md-editor {
    background-color: transparent !important;
  }
  .w-md-editor.w-md-editor-dark {
    background-color: transparent !important;
    color: white !important;
  }
  .w-md-editor-text-textarea,
  .w-md-editor-text {
    color: inherit !important;
    background-color: transparent !important;
    font-size: 14px !important;
    line-height: 1.5 !important;
  }
  .w-md-editor.w-md-editor-dark .w-md-editor-text-textarea,
  .w-md-editor.w-md-editor-dark .w-md-editor-text {
    color: white !important;
    background-color: transparent !important;
  }
  .w-md-editor-toolbar {
    background-color: rgb(249 250 251) !important;
    border-bottom: 1px solid rgb(229 231 235) !important;
  }
  .w-md-editor.w-md-editor-dark .w-md-editor-toolbar {
    background-color: rgb(17 24 39) !important;
    border-bottom: 1px solid rgb(75 85 99) !important;
  }
  .w-md-editor-toolbar-divider {
    background-color: rgb(229 231 235) !important;
  }
  .w-md-editor.w-md-editor-dark .w-md-editor-toolbar-divider {
    background-color: rgb(75 85 99) !important;
  }
`

interface ClarificationModalProps {
  isOpen: boolean
  onClose: () => void
  onSend: (comment: string) => Promise<void>
  initialComment: string
  isLoading: boolean
  error: string
  invoice?: any  // Add invoice data for structured preview
  discrepancies?: any[]  // Add discrepancy data
}

// Structured Preview Component
function StructuredPreview({ invoice, discrepancies }: { invoice: any, discrepancies: any[] }) {
  const formatCurrency = (amount: number) => {
    const rounded = Math.round(amount * 100) / 100 // Round to 2 decimal places
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(rounded)
  }
  
  const formatFriendlyDate = (date: any) => {
    if (!date) return 'N/A'
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short", 
      day: "numeric",
    })
  }

  if (!invoice || !discrepancies) {
    return <div className="text-gray-500 italic">No data available for preview</div>
  }

  // Group discrepancies by type
  const lineItemDiscrepancies = discrepancies.filter(d => d.type.startsWith('lineItem'))
  const totalDiscrepancies = discrepancies.filter(d => !d.type.startsWith('lineItem'))

  const vendorName = invoice?.vendor || invoice?.supplierInfo?.name || 'Vendor'
  const invoiceNumber = invoice?.invoiceDetails?.invoiceNumber || 'N/A'
  const poNumber = invoice?.orderNumber || invoice?.id || 'N/A'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border">
        <h2 className="text-lg font-semibold mb-2">Invoice Discrepancy Notice</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>To:</strong> {vendorName}</p>
            <p><strong>From:</strong> George Williams, Procurement Department</p>
            <p><strong>Date:</strong> {formatFriendlyDate(new Date())}</p>
          </div>
          <div>
            <p><strong>Invoice Number:</strong> {invoiceNumber}</p>
            <p><strong>Purchase Order Number:</strong> {poNumber}</p>
          </div>
        </div>
      </div>

      {/* Introduction */}
      <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          We have completed our review of the referenced invoice and have identified discrepancies between the invoiced amounts and our original Purchase Order. Please review the following details and provide clarification at your earliest convenience.
        </p>
      </div>

      {/* Line Item Discrepancies Table */}
      {lineItemDiscrepancies.length > 0 && (
        <div>
          <h3 className="text-md font-semibold mb-3">Line Item Discrepancies</h3>
          <div className="overflow-x-auto border rounded-md">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-400 border-b">Item Description</th>
                  <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-400 border-b">Field</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Purchase Order</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Invoice</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Variance</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  // Group by item
                  const itemGroups: { [key: string]: any[] } = {}
                  lineItemDiscrepancies.forEach(d => {
                    const itemMatch = d.message.match(/Line Item '([^']+)'/)
                    const itemName = itemMatch ? itemMatch[1] : d.id
                    if (!itemGroups[itemName]) {
                      itemGroups[itemName] = []
                    }
                    itemGroups[itemName].push(d)
                  })

                  return Object.entries(itemGroups).map(([itemName, discrepancies]) => 
                    discrepancies.map((d, index) => {
                      // Round all numeric values to 2 decimal places
                      const roundedPoValue = Math.round(Number(d.poValue) * 100) / 100
                      const roundedInvValue = Math.round(Number(d.invoiceValue) * 100) / 100
                      
                      const poValue = d.type === 'lineItemQuantity' ? 
                        String(roundedPoValue) : 
                        formatCurrency(roundedPoValue)
                      const invValue = d.type === 'lineItemQuantity' ? 
                        String(roundedInvValue) : 
                        formatCurrency(roundedInvValue)
                      
                      let fieldName = ''
                      let difference = ''
                      
                      if (d.type === 'lineItemQuantity') {
                        fieldName = 'Quantity'
                        const diff = Math.round((roundedInvValue - roundedPoValue) * 100) / 100
                        difference = `${diff} units`
                      } else if (d.type === 'lineItemPrice') {
                        fieldName = 'Unit Price'
                        const diff = Math.round((roundedInvValue - roundedPoValue) * 100) / 100
                        difference = formatCurrency(diff)
                      } else if (d.type === 'lineItemExtension') {
                        fieldName = 'Extended Amount'
                        const diff = Math.round((roundedInvValue - roundedPoValue) * 100) / 100
                        difference = formatCurrency(diff)
                      }
                      
                      return (
                        <tr key={`${itemName}-${d.type}`} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                          <td className="p-3">{index === 0 ? itemName : ''}</td>
                          <td className="p-3">{fieldName}</td>
                          <td className="p-3 text-right">{poValue}</td>
                          <td className="p-3 text-right">{invValue}</td>
                          <td className="p-3 text-right">{difference}</td>
                        </tr>
                      )
                    })
                  ).flat()
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Total Discrepancies Table */}
      {totalDiscrepancies.length > 0 && (
        <div>
          <h3 className="text-md font-semibold mb-3">Summary Totals Discrepancies</h3>
          <div className="overflow-x-auto border rounded-md">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-400 border-b">Category</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Purchase Order</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Invoice</th>
                  <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-400 border-b">Variance</th>
                </tr>
              </thead>
              <tbody>
                {totalDiscrepancies.map(d => {
                  let categoryName = ''
                  if (d.type === 'subtotal') categoryName = 'Subtotal'
                  else if (d.type === 'shipping') categoryName = 'Shipping & Handling'
                  else if (d.type === 'tax') categoryName = 'Tax'
                  else if (d.type === 'grandTotal') categoryName = 'Grand Total'
                  
                  // Round all values to 2 decimal places
                  const roundedPoValue = Math.round(Number(d.poValue) * 100) / 100
                  const roundedInvValue = Math.round(Number(d.invoiceValue) * 100) / 100
                  const roundedDifference = Math.round((roundedInvValue - roundedPoValue) * 100) / 100
                  
                  const poValue = formatCurrency(roundedPoValue)
                  const invValue = formatCurrency(roundedInvValue)
                  const difference = formatCurrency(roundedDifference)
                  
                  return (
                    <tr key={d.type} className={`border-b hover:bg-gray-50 dark:hover:bg-gray-800 ${d.type === 'grandTotal' ? 'font-semibold' : ''}`}>
                      <td className="p-3">{categoryName}</td>
                      <td className="p-3 text-right">{poValue}</td>
                      <td className="p-3 text-right">{invValue}</td>
                      <td className="p-3 text-right">{difference}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resolution Required */}
      <div className="bg-yellow-50 dark:bg-yellow-950/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <h3 className="text-md font-semibold mb-2">Resolution Required</h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
          To facilitate prompt payment processing, please provide clarification regarding the following:
        </p>
        <ol className="text-sm text-gray-700 dark:text-gray-300 list-decimal list-inside space-y-1">
          <li><strong>Partial Shipment:</strong> Are the reduced quantities due to a partial shipment with remaining items to be delivered separately?</li>
          <li><strong>Corrected Invoice:</strong> Should we expect a revised invoice reflecting the correct quantities and amounts as per the original Purchase Order?</li>
          <li><strong>Shipping Status:</strong> Are there any delays or issues affecting the complete fulfillment of this order?</li>
        </ol>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border">
        <div className="text-sm space-y-1">
          <p className="font-medium">Best regards,</p>
          <p className="font-semibold">George Williams</p>
          <p>Procurement Department</p>
          <p>CLK Multifamily Management</p>
          <p>Phone: (555) 123-4567</p>
          <p>Email: george.williams@clkmultifamily.com</p>
        </div>
        <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-950/50 rounded border-l-4 border-blue-400">
          <p className="text-sm text-blue-700 dark:text-blue-300 italic font-medium">
            📧 Please reply with your clarification to expedite payment processing.
          </p>
        </div>
      </div>
    </div>
  )
}

export function ClarificationModal({
  isOpen,
  onClose,
  onSend,
  initialComment,
  isLoading,
  error,
  invoice,
  discrepancies
}: ClarificationModalProps) {
  const [comment, setComment] = useState("")
  const [isEditMode, setIsEditMode] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Theme detection for MDEditor
  useEffect(() => {
    const checkTheme = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }
    
    // Initial check
    checkTheme()
    
    // Listen for theme changes
    const observer = new MutationObserver(checkTheme)
    observer.observe(document.documentElement, { 
      attributes: true, 
      attributeFilter: ['class'] 
    })
    
    return () => observer.disconnect()
  }, [])

  // Set initial comment when modal opens
  useEffect(() => {
    if (isOpen && initialComment) {
      setComment(initialComment)
    }
  }, [isOpen, initialComment])

  const handleSend = async () => {
    if (!comment.trim()) return
    await onSend(comment)
  }

  const handleClose = () => {
    setComment("")
    setIsEditMode(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-xl shadow-2xl w-[50vw] mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-red-100 dark:bg-red-950/50 rounded-full p-4">
              <MessageSquareWarning className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
          </div>
          
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold mb-3">Request Clarification from Vendor</h3>
            <p className="text-gray-600 dark:text-gray-400 text-base">
              Review and customize the AI-generated message for the vendor regarding invoice discrepancies.
            </p>
          </div>
          <div className="flex items-center justify-between mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-700 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      Content Generated by Scout AI
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                      AI-powered discrepancy analysis and vendor communication
                    </p>
                  </div>
                </div>
              </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-white">
                  Message Content <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    variant={isEditMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsEditMode(true)}
                    className="text-xs"
                  >
                    <Edit3 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant={!isEditMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsEditMode(false)}
                    className="text-xs"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Preview
                  </Button>
                </div>
              </div>
              
              {isEditMode ? (
                <div className="relative border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white dark:bg-gray-900">
                  <style dangerouslySetInnerHTML={{ __html: mdEditorStyles }} />
                  <MDEditor
                    value={comment}
                    onChange={(value) => setComment(value || "")}
                    preview="edit"
                    hideToolbar={false}
                    height={400}
                    textareaProps={{
                      placeholder: "Enter your detailed comment for the vendor...",
                      disabled: isLoading,
                      style: {
                        fontSize: '14px',
                        lineHeight: '1.5',
                        color: 'inherit',
                        backgroundColor: 'transparent'
                      }
                    }}
                    data-color-mode={isDarkMode ? 'dark' : 'light'}
                    style={{
                      backgroundColor: 'transparent',
                      color: 'inherit'
                    }}
                  />
                </div>
              ) : (
                <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 bg-white dark:bg-gray-900 min-h-[400px] overflow-auto">
                  {invoice && discrepancies && discrepancies.length > 0 ? (
                    <StructuredPreview invoice={invoice} discrepancies={discrepancies} />
                  ) : comment ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <Markdown>{comment}</Markdown>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-32 text-gray-500 italic">
                      Preview will appear here when content is available
                    </div>
                  )}
                </div>
              )}
              
              {/* Scout AI Badge */}

              
              {error && (
                <div className="flex items-start gap-2 mt-3 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-red-600 dark:text-red-400 text-sm">
                    {error}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="px-6 py-2"
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2"
              onClick={handleSend}
              disabled={isLoading || !comment.trim()}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Sending...
                </>
              ) : (
                "Send Request"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 