"use client"

import { useState } from "react"
import {
  X,
  FileText,
  Download,
  FileSpreadsheet,
  FileIcon as FilePdf,
  FileSpreadsheetIcon as FileCsv,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { motion, AnimatePresence } from "framer-motion"

interface ExportOptionsModalProps {
  isOpen: boolean
  onClose: () => void
  purchaseOrder: any
  mode: "report" | "export"
  onExport: (format: string) => void
}

export function ExportOptionsModal({ isOpen, onClose, purchaseOrder, mode, onExport }: ExportOptionsModalProps) {
  const [format, setFormat] = useState(mode === "report" ? "pdf" : "csv")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleExport = () => {
    if (!format) {
      setError("Please select a format")
      return
    }

    setIsLoading(true)
    onExport(format)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <AnimatePresence>
        <div
          className="bg-white rounded-lg shadow-lg max-w-md w-full relative overflow-hidden"
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">{mode === "report" ? "Generate Report" : "Export Data"}</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                {mode === "report"
                  ? "Choose a format for your purchase order report"
                  : "Select a format to export your purchase order data"}
              </p>

              <div className="bg-blue-50 p-3 rounded-md border border-blue-100 mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-500" />
                  <div className="font-medium text-blue-700">
                    {purchaseOrder.id}: {purchaseOrder.title}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <RadioGroup value={format} onValueChange={setFormat} className="space-y-2">
                  {mode === "report" ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="pdf" id="pdf" />
                        <Label htmlFor="pdf" className="flex items-center gap-2 cursor-pointer">
                          <FilePdf className="h-5 w-5 text-red-500" />
                          <span>PDF Document</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="docx" id="docx" />
                        <Label htmlFor="docx" className="flex items-center gap-2 cursor-pointer">
                          <FileText className="h-5 w-5 text-blue-500" />
                          <span>Word Document (.docx)</span>
                        </Label>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="csv" id="csv" />
                        <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                          <FileCsv className="h-5 w-5 text-green-500" />
                          <span>CSV Spreadsheet</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="xlsx" id="xlsx" />
                        <Label htmlFor="xlsx" className="flex items-center gap-2 cursor-pointer">
                          <FileSpreadsheet className="h-5 w-5 text-green-700" />
                          <span>Excel Spreadsheet (.xlsx)</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="json" id="json" />
                        <Label htmlFor="json" className="flex items-center gap-2 cursor-pointer">
                          <FileText className="h-5 w-5 text-yellow-500" />
                          <span>JSON Data</span>
                        </Label>
                      </div>
                    </>
                  )}
                </RadioGroup>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4 flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleExport}
                disabled={isLoading}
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
                    Processing...
                  </>
                ) : (
                  <>
                    {mode === "report" ? (
                      <>
                        <FileText className="h-4 w-4 mr-2" />
                        Generate Report
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Export Data
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </AnimatePresence>
    </div>
  )
}
