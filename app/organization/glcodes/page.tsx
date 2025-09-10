"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { 
  FileText, 
  Plus, 
  RefreshCw, 
  Edit, 
  Save, 
  X, 
  Trash2, 
  MoreHorizontal,
  Search,
  Filter,
  Columns3,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react"
import { toast } from "sonner"

interface GLCode {
  id: string
  name: string
  accountNumber: string
}

interface GLCodesResponse {
  success: boolean
  glCodes: GLCode[]
  syncStatus?: string
  lastSyncAt?: string
}

export default function GLCodesPage() {
  const [glCodes, setGlCodes] = useState<GLCode[]>([])
  const [syncStatus, setSyncStatus] = useState<string>("idle")
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [editingAccountNumber, setEditingAccountNumber] = useState("")
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState("")
  const [newAccountNumber, setNewAccountNumber] = useState("")
  
  // Table state
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [columnVisibility, setColumnVisibility] = useState({
    name: true,
    accountNumber: true,
    actions: true
  })

  const loadGLCodes = async () => {
    try {
      const response = await fetch('/api/organization/glcodes')
      const result: GLCodesResponse = await response.json()
      
      if (result.success) {
        setGlCodes(result.glCodes)
        setSyncStatus(result.syncStatus || "idle")
        setLastSyncAt(result.lastSyncAt || null)
        
        // Start polling if syncing
        if (result.syncStatus === 'syncing') {
          startPolling()
        }
      }
    } catch (error) {
      console.error('Error loading GL codes:', error)
      toast.error('Failed to load GL codes')
    }
  }

  useEffect(() => {
    loadGLCodes()
  }, [])

  const handleSyncGLCodes = async () => {
    try {
      setIsSyncing(true)
      setSyncStatus('syncing')
      
      const response = await fetch('/api/organization/glcodes/sync-glcodes', {
        method: 'POST'
      })
      
      if (response.ok) {
        toast.success('GL codes sync started')
        startPolling()
      } else {
        toast.error('Failed to start GL codes sync')
        setSyncStatus('idle')
      }
    } catch (error) {
      console.error('Error syncing GL codes:', error)
      toast.error('Failed to sync GL codes')
      setSyncStatus('idle')
    } finally {
      setIsSyncing(false)
    }
  }

  const startPolling = () => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/organization/glcodes')
        const result: GLCodesResponse = await response.json()
        
        if (result.success) {
          setGlCodes(result.glCodes)
          setSyncStatus(result.syncStatus || "idle")
          setLastSyncAt(result.lastSyncAt || null)
          
          if (result.syncStatus === 'completed') {
            clearInterval(pollInterval)
            toast.success('GL codes sync completed')
          } else if (result.syncStatus === 'failed') {
            clearInterval(pollInterval)
            toast.error('GL codes sync failed')
          }
        }
      } catch (error) {
        console.error('Error polling GL codes:', error)
      }
    }, 2000)

    // Cleanup after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval)
    }, 300000)
  }

  const handleEdit = (glCode: GLCode) => {
    setEditingId(glCode.id)
    setEditingName(glCode.name)
    setEditingAccountNumber(glCode.accountNumber)
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditingName("")
    setEditingAccountNumber("")
  }

  const handleSave = async () => {
    if (!editingId) return
    
    try {
      const response = await fetch(`/api/organization/glcodes/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editingName,
          accountNumber: editingAccountNumber,
        }),
      })

      if (response.ok) {
        toast.success('GL code updated successfully')
        setGlCodes(prev => prev.map(glCode => 
          glCode.id === editingId 
            ? { ...glCode, name: editingName, accountNumber: editingAccountNumber }
            : glCode
        ))
        handleCancel()
      } else {
        toast.error('Failed to update GL code')
      }
    } catch (error) {
      console.error('Error updating GL code:', error)
      toast.error('Failed to update GL code')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this GL code?')) return
    
    try {
      const response = await fetch(`/api/organization/glcodes/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('GL code deleted successfully')
        setGlCodes(prev => prev.filter(glCode => glCode.id !== id))
      } else {
        toast.error('Failed to delete GL code')
      }
    } catch (error) {
      console.error('Error deleting GL code:', error)
      toast.error('Failed to delete GL code')
    }
  }

  const handleAddNew = () => {
    setIsAdding(true)
    setNewName("")
    setNewAccountNumber("")
  }

  const handleAddSave = async () => {
    if (!newName.trim() || !newAccountNumber.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      const response = await fetch('/api/organization/glcodes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newName.trim(),
          accountNumber: newAccountNumber.trim(),
        }),
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          toast.success('GL code added successfully')
          setGlCodes(prev => [...prev, result.glCode])
          handleAddCancel()
        } else {
          toast.error('Failed to add GL code')
        }
      } else {
        toast.error('Failed to add GL code')
      }
    } catch (error) {
      console.error('Error adding GL code:', error)
      toast.error('Failed to add GL code')
    }
  }

  const handleAddCancel = () => {
    setIsAdding(false)
    setNewName("")
    setNewAccountNumber("")
  }

  // Filter and paginate data
  const filteredData = glCodes.filter(glCode =>
    glCode.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    glCode.accountNumber.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalPages = Math.ceil(filteredData.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedData = filteredData.slice(startIndex, endIndex)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-5 w-5 md:h-6 md:w-6" />
            GL Codes
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage your organization's General Ledger codes for RealPage integration.
          </p>
          {lastSyncAt && (
            <span className="text-xs md:text-sm text-muted-foreground mt-1 block lg:hidden">
              Last synced: {new Date(lastSyncAt).toLocaleString()}
            </span>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {lastSyncAt && (
            <span className="hidden lg:block text-sm text-muted-foreground">
              Last synced: {new Date(lastSyncAt).toLocaleString()}
            </span>
          )}
          <Button 
            onClick={handleSyncGLCodes} 
            size="sm" 
            variant="outline"
            disabled={isSyncing}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync from RealPage'}
          </Button>
          <Button onClick={handleAddNew} size="sm" className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add GL Code
          </Button>
        </div>
      </div>

      {/* Add New Form */}
      {isAdding && (
        <div className="border rounded-lg p-6 space-y-4 bg-card">
          <h4 className="font-medium">Add New GL Code</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="new-name">Name</Label>
              <Input
                id="new-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter GL Code name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-account">Account Number from RealPage</Label>
              <Input
                id="new-account"
                value={newAccountNumber}
                onChange={(e) => setNewAccountNumber(e.target.value)}
                placeholder="Enter account number"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAddSave} size="sm">
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button onClick={handleAddCancel} variant="outline" size="sm">
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Table Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search GL codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-full sm:w-64"
            />
          </div>
          <Badge variant="secondary" className="text-xs w-fit">
            {filteredData.length} {filteredData.length === 1 ? 'code' : 'codes'}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                <Columns3 className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Columns</span>
                <span className="sm:hidden">Cols</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => setColumnVisibility(prev => ({ ...prev, name: !prev.name }))}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={columnVisibility.name}
                    readOnly
                    className="h-4 w-4"
                  />
                  Name
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setColumnVisibility(prev => ({ ...prev, accountNumber: !prev.accountNumber }))}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={columnVisibility.accountNumber}
                    readOnly
                    className="h-4 w-4"
                  />
                  Account Number
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {columnVisibility.name && (
                <TableHead className="font-medium">Name</TableHead>
              )}
              {columnVisibility.accountNumber && (
                <TableHead className="font-medium">Account Number from RealPage</TableHead>
              )}
              {columnVisibility.actions && (
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((glCode) => (
              <TableRow key={glCode.id} className="hover:bg-muted/50">
                {columnVisibility.name && (
                  <TableCell>
                    {editingId === glCode.id ? (
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="h-8 border-transparent bg-transparent p-0 shadow-none focus-visible:border"
                      />
                    ) : (
                      <span className="font-medium">{glCode.name}</span>
                    )}
                  </TableCell>
                )}
                {columnVisibility.accountNumber && (
                  <TableCell>
                    {editingId === glCode.id ? (
                      <Input
                        value={editingAccountNumber}
                        onChange={(e) => setEditingAccountNumber(e.target.value)}
                        className="h-8 border-transparent bg-transparent p-0 shadow-none focus-visible:border"
                      />
                    ) : (
                      <span className="text-muted-foreground">{glCode.accountNumber}</span>
                    )}
                  </TableCell>
                )}
                {columnVisibility.actions && (
                  <TableCell className="text-right">
                    {editingId === glCode.id ? (
                      <div className="flex gap-1 justify-end">
                        <Button onClick={handleSave} size="sm" variant="outline">
                          <Save className="h-3 w-3" />
                        </Button>
                        <Button onClick={handleCancel} size="sm" variant="outline">
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32">
                          <DropdownMenuItem onClick={() => handleEdit(glCode)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(glCode.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
            {paginatedData.length === 0 && !isAdding && (
              <TableRow>
                <TableCell 
                  colSpan={Object.values(columnVisibility).filter(Boolean).length} 
                  className="text-center text-muted-foreground py-8"
                >
                  {searchQuery ? 'No GL codes found matching your search.' : 'No GL codes found. Add your first GL code to get started.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground order-2 sm:order-1">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredData.length)} of {filteredData.length} results
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 order-1 sm:order-2">
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(Number(value))
                setCurrentPage(1)
              }}
            >
              <SelectTrigger className="w-full sm:w-20 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center justify-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => prev - 1)}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-2 text-sm whitespace-nowrap">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 