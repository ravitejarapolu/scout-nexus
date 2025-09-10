"use client"

import { useState, useEffect, Suspense } from "react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Upload, CheckCircle, AlertCircle, X, CloudUpload, FileCheck, Loader2, Download, Building2, Edit, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { PropertyDataTable } from "@/components/organization/property-table/property-data-table"
import { Skeleton } from "@/components/ui/skeleton"
import { useProperties } from "@/hooks/use-properties"

interface Property {
  id: string
  propertyName: string
  locationId: string
  rpId?: string
  siteId?: string
  lastSync?: string
  isSynced?: boolean
}

interface CsvValidationResult {
  isValid: boolean
  errors: string[]
  headers: string[]
  rowCount: number
}

export default function PropertiesPage() {
  const { data: properties = [], isLoading, error, refetch } = useProperties()
  const [hasExistingProperties, setHasExistingProperties] = useState(false)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvText, setCsvText] = useState("")
  const [csvValidation, setCsvValidation] = useState<CsvValidationResult>({
    isValid: false,
    errors: [],
    headers: [],
    rowCount: 0
  })
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isUploadingProperties, setIsUploadingProperties] = useState(false)

  const requiredHeaders = ["LOCATION_ID","REALPAGE_ID","ONESITE_ID","PROPERTY_NAME"]

  // Update hasExistingProperties when properties data changes
  useEffect(() => {
    setHasExistingProperties(properties.length > 0)
  }, [properties])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const processFile = (file: File) => {
    setCsvFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      setCsvText(text)
      validateCsv(text)
    }
    reader.readAsText(file)
  }

  const validateCsv = (csvText: string) => {
    const lines = csvText.trim().split('\n')
    if (lines.length < 2) {
      setCsvValidation({
        isValid: false,
        errors: ['CSV must have at least a header row and one data row'],
        headers: [],
        rowCount: 0
      })
      return
    }

    const headers = lines[0].split(',').map((h: string) => h.trim())
    const missingHeaders = requiredHeaders.filter(header => !headers.includes(header))
    
    if (missingHeaders.length > 0) {
      setCsvValidation({
        isValid: false,
        errors: [`Missing required headers: ${missingHeaders.join(', ')}`],
        headers,
        rowCount: lines.length - 1
      })
      return
    }

    setCsvValidation({
      isValid: true,
      errors: [],
      headers,
      rowCount: lines.length - 1
    })
  }

  const handleUploadProperties = async () => {
    if (!csvValidation.isValid || !csvText) {
      toast.error("Please upload a valid CSV file first")
      return
    }

    setIsUploadingProperties(true)
    try {
      const response = await fetch('/api/organization/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          csvData: csvText
        })
      })
      
      if (response.ok) {
        toast.success("Properties uploaded successfully!")
        // Clear the form
        setCsvFile(null)
        setCsvText("")
        setCsvValidation({ isValid: false, errors: [], headers: [], rowCount: 0 })
        // Reload properties using TanStack Query
        refetch()
      } else {
        toast.error("Failed to upload properties. Please try again.")
      }
    } catch {
      toast.error("An error occurred while uploading properties.")
    } finally {
      setIsUploadingProperties(false)
    }
  }

  const downloadTemplate = () => {
    const headers = requiredHeaders.join(',')
    const sampleData = 'Sample Property,12345,RP001,SITE001'
    const csvContent = `${headers}\n${sampleData}`
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'property-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      processFile(files[0])
    }
  }

  // Fallback component for PropertyDataTable
  const PropertyDataTableFallback = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Properties
          </h2>
          <p className="text-muted-foreground">
            Your organization's properties are listed below. Click on any field to edit.
          </p>
        </div>
      </div>
      <div className="border rounded-lg">
        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-[200px]" />
            <Skeleton className="h-8 w-[100px]" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[150px]" />
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-4 w-[60px]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  // Fallback component for CSV Upload
  const Fallback = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-[200px]" />
        <Skeleton className="h-8 w-[150px]" />
      </div>
      
      <div className="space-y-4">
        <Skeleton className="h-6 w-[180px]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 border rounded-lg">
              <Skeleton className="h-4 w-[120px] mb-2" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  if (isLoading) {
    return <Fallback />
  }

  if (hasExistingProperties) {
    return (
      <Suspense fallback={<PropertyDataTableFallback />}>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                <Building2 className="h-6 w-6" />
                Properties
              </h2>
              <p className="text-muted-foreground">
                Your organization's properties are listed below. Click on any field to edit.
              </p>
            </div>
          </div>
          <div className="border rounded-lg">
            <PropertyDataTable 
              onUpdateProperty={refetch}
            />
          </div>
        </div>
      </Suspense>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Property List (CSV Format)</h2>
        <Button
          variant="default"
          size="sm"
          onClick={downloadTemplate}
          className="h-8 px-3 text-xs text-white hover:bg-blue-50 transition-colors duration-200"
        >
          <Download className="h-3 w-3 mr-1" />
          Download Template
        </Button>
      </div>
      
      {/* Attribute Explanations */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Required CSV Attributes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="font-medium text-sm text-blue-600">LOCATION_ID</div>
            <div className="text-xs text-muted-foreground mt-1">
              Unique identifier for the property location in RealPage system. Found in Property Management → Property Details.
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="font-medium text-sm text-blue-600">REALPAGE_ID</div>
            <div className="text-xs text-muted-foreground mt-1">
              RealPage Application ID. Located in System Administration → Application Settings.
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="font-medium text-sm text-blue-600">ONESITE_ID</div>
            <div className="text-xs text-muted-foreground mt-1">
              OneSite system identifier. Available in OneSite → Property Configuration → Site ID.
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="font-medium text-sm text-blue-600">PROPERTY_NAME</div>
            <div className="text-xs text-muted-foreground mt-1">
              Display name of the property as it appears in RealPage reports and dashboards.
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* File Upload Area */}
      <div className="space-y-6">
        <div className="max-w-4xl mx-auto">
          {!csvValidation.isValid && (
            <div className="text-center mb-6">
              <h3 className="text-lg font-medium mb-2">Upload CSV File</h3>
              <p className="text-sm text-muted-foreground">
                Upload your property data file to get started
              </p>
            </div>
          )}
          
          <div className="relative group">
            {/* Upload Input */}
            {!csvValidation.isValid && (
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                id="csv-upload"
                data-testid="csv-upload-input"
                disabled={isUploading}
              />
            )}
            
            {/* Upload Dropzone */}
            {!csvValidation.isValid && (
              <div 
                className={`
                  relative overflow-hidden border-2 border-dashed rounded-xl p-8 text-center 
                  transition-all duration-500 ease-in-out cursor-pointer
                  ${isUploading ? 'border-blue-400 bg-blue-50' : ''}
                  ${isDragActive ? 'border-blue-500 bg-blue-50 scale-[1.02]' : ''}
                  ${!isUploading && !isDragActive ? 'border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50 group-hover:scale-[1.01]' : ''}
                `}
                data-testid="csv-upload-dropzone"
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragActive(false)
                  const files = Array.from(e.dataTransfer.files)
                  const uploadedFile = files.find(file => file.type === 'text/csv' || file.name.endsWith('.csv'))
                  if (uploadedFile) {
                    processFile(uploadedFile)
                  } else {
                    toast.error("Please upload a valid CSV file")
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragActive(true)
                }}
                onDragEnter={(e) => {
                  e.preventDefault()
                  setIsDragActive(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setIsDragActive(false)
                }}
                onClick={() => !isUploading && document.getElementById('csv-upload')?.click()}
              >
                {/* Background animation */}
                <div className={`absolute inset-0 bg-gradient-to-r from-primary/5 to-blue-500/5 transition-opacity duration-300 ${isDragActive ? 'opacity-100' : 'opacity-0'}`} />
                
                {isUploading ? (
                  <div className="space-y-4 relative z-10">
                    <div className="relative">
                      <CloudUpload className="h-12 w-12 text-blue-500 mx-auto animate-bounce" />
                      <div className="absolute -top-1 -right-1">
                        <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                      </div>
                    </div>
                    <div>
                      <p className="text-lg font-medium text-blue-700">Processing file...</p>
                      <p className="text-sm text-blue-600">Validating CSV format and transforming to table</p>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-500 h-2 rounded-full animate-pulse w-3/4 transition-all duration-1000"></div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 relative z-10">
                    <div className="relative">
                      <CloudUpload className={`h-12 w-12 mx-auto transition-all duration-300 ${isDragActive ? 'text-blue-500 scale-110' : 'text-muted-foreground group-hover:text-primary group-hover:scale-105'}`} />
                      {isDragActive && (
                        <div className="absolute -inset-2 border-2 border-blue-400 rounded-full animate-ping"></div>
                      )}
                    </div>
                    <div>
                      <p className={`text-lg font-medium transition-colors duration-300 ${isDragActive ? 'text-blue-700' : 'text-foreground group-hover:text-primary'}`}>
                        {isDragActive ? '📂 Drop your file here!' : 'Drop your CSV file here or click to browse'}
                      </p>
                      <p className={`text-sm transition-colors duration-300 ${isDragActive ? 'text-blue-600' : 'text-muted-foreground'}`}>
                        {isDragActive ? 'Release to upload and preview as table' : 'Supports .csv files only • Transforms into data table'}
                      </p>
                    </div>
                    {!isDragActive && (
                      <div className="flex items-center justify-center space-x-2 text-xs text-muted-foreground">
                        <div className="w-2 h-2 bg-muted-foreground/30 rounded-full animate-pulse"></div>
                        <span>Max file size: 10MB</span>
                        <div className="w-2 h-2 bg-muted-foreground/30 rounded-full animate-pulse delay-75"></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Property Data Table */}
            {csvValidation.isValid && csvText && csvFile && !isUploading && (
              <div className="animate-in slide-in-from-bottom-4 duration-700 ease-out" data-testid="property-data-table">
                <div className="border border-green-200 rounded-xl shadow-lg overflow-hidden bg-white">
                  {/* Table Header with File Info */}
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <FileCheck className="h-6 w-6 text-green-600" />
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-600 rounded-full"></div>
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-green-800">
                            ✨ Property Data Loaded
                          </h4>
                          <div className="flex items-center space-x-3 text-sm text-green-600">
                            <span className="font-medium">{csvFile.name}</span>
                            <span>•</span>
                            <span>({(csvFile.size / 1024).toFixed(1)} KB)</span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <CheckCircle className="h-3 w-3" />
                              <span>{csvValidation.rowCount} properties</span>
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          Ready to upload
                        </div>
                        <Button 
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600 transition-colors duration-200 group"
                          data-testid="remove-file-button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setCsvFile(null)
                            setCsvText("")
                            setCsvValidation({ isValid: false, errors: [], headers: [], rowCount: 0 })
                            setIsDragActive(false)
                            toast.info("Table cleared • Upload a new file to continue")
                            // Reset the file input
                            const fileInput = document.getElementById('csv-upload') as HTMLInputElement
                            if (fileInput) fileInput.value = ''
                          }}
                        >
                          <X className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Data Table */}
                  <div className="overflow-x-auto max-h-80">
                    <Table>
                      <TableHeader className="sticky top-0 bg-white">
                        <TableRow className="bg-muted/30">
                          {requiredHeaders.map((header) => (
                            <TableHead 
                              key={header} 
                              className="whitespace-nowrap font-semibold text-foreground border-r border-muted" 
                            >
                              {header}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {csvText.split('\n').slice(1).filter(line => line.trim()).map((line, rowIndex) => {
                          const values = line.split(',').map(v => v.trim())
                          return (
                            <TableRow 
                              key={rowIndex} 
                              className="hover:bg-green-50/50 transition-colors duration-200 border-b border-muted/30" 
                            >
                              {requiredHeaders.map((_, colIndex) => (
                                <TableCell key={colIndex} className="whitespace-nowrap border-r border-muted/20 py-3">
                                  {values[colIndex] || (
                                    <span className="text-muted-foreground italic">—</span>
                                  )}
                                </TableCell>
                              ))}
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {/* Table Footer */}
                  <div className="p-3 bg-muted/20 border-t border-green-200 text-center">
                    <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>
                        Showing <strong>{csvValidation.rowCount}</strong> properties ready for import
                      </span>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse delay-75"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Upload Button */}
          {csvValidation.isValid && csvText && csvFile && !isUploading && (
            <div className="flex justify-center">
              <Button 
                onClick={handleUploadProperties}
                disabled={isUploadingProperties}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isUploadingProperties ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading Properties...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload {csvValidation.rowCount} Properties
                  </>
                )}
              </Button>
            </div>
          )}
          
          {/* Validation Results */}
          {csvValidation.errors.length > 0 && !isUploading && (
            <div className="animate-in slide-in-from-bottom-2 duration-300">
              <div className="p-4 rounded-lg border bg-red-50 border-red-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="h-5 w-5 text-red-600 animate-pulse" />
                  <span className="text-sm font-medium text-red-700">Invalid CSV Format</span>
                </div>
                <ul className="text-sm text-red-600 space-y-2">
                  {csvValidation.errors.map((error, index) => (
                    <li key={index} className="flex items-start space-x-2 animate-in slide-in-from-left-1" style={{ animationDelay: `${index * 100}ms` }}>
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>{error}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 p-3 bg-red-100 rounded-md">
                  <p className="text-xs text-red-700 font-medium mb-1">Required format:</p>
                  <code className="text-xs text-red-800 bg-red-200 px-2 py-1 rounded">
                    {requiredHeaders.join(',')}
                  </code>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

 