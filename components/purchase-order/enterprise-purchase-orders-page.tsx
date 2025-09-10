"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Search,
  FileText,
  Send,
  Calendar,
  Clock,
  Eye,
  GripVertical,
  MoreHorizontal,
  Upload
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  EnhancedSendBatchModal,
  EnhancedScheduleBatchModal,
  EnhancedSendIndividualModal,
  SimplifiedSchedulePOModal,
} from "./modal-enhancements"
import { toast } from "sonner"
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  rectIntersection,
} from '@dnd-kit/core'
import type { PurchaseOrder } from "@/types"
import { SavingsProvider, useSavings } from "@/hooks/use-savings"
import batchesData from "@/data/batches.json"
import { createCsvTemplate, downloadCsv } from "@/utils/create-csv-template"

// Import the separated components
import {
  DraggablePOItem,
  DroppableArea,
  AnimatedBatchItem,
  type BatchedPO,
  type ProcessedBatch,
  type DashboardStats
} from "./enterprise"

import AILoading from "@/components/purchase-order/enterprise/ai-loading"
import { IndividualMatchResultCard } from "@/components/purchase-order/enterprise/IndividualMatchResultCard"
import { ManualLinkPO } from "@/components/purchase-order/enterprise/ManualLinkPO"
import { ActivePO } from "./enterprise/ActivePO"

function DashboardContent() {
  const router = useRouter()
  const { savingsPercentage } = useSavings()

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPOs, setSelectedPOs] = useState<string[]>([])
  const [currentBatch, setCurrentBatch] = useState<BatchedPO[]>([])
  const [processedBatches, setProcessedBatches] = useState<ProcessedBatch[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  // Modal states
  const [isSendModalOpen, setIsSendModalOpen] = useState(false)
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [isSendIndividualModalOpen, setIsSendIndividualModalOpen] = useState(false)
  const [isScheduleIndividualModalOpen, setIsScheduleIndividualModalOpen] = useState(false)
  const [isSinglePOConfirmationOpen, setIsSinglePOConfirmationOpen] = useState(false)
  const [sendEmail, setSendEmail] = useState("accounting@clkmm.com")
  const [scheduleDate, setScheduleDate] = useState("")
  const [scheduleTime, setScheduleTime] = useState("")
  const [scheduleEmail, setScheduleEmail] = useState("accounting@clkmm.com")

  // Individual processing state
  const [individualPO, setIndividualPO] = useState<BatchedPO | null>(null)

  // Batch naming state
  const [batchName, setBatchName] = useState("")

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 15,
        delay: 100,
        tolerance: 5,
      },
    })
  )

  // Dashboard stats
  const dashboardStats: DashboardStats = {
    scheduled: processedBatches.filter(b => b.status === 'Scheduled').length,
    sent: processedBatches.filter(b => b.status === 'Sent').length,
    viewed: processedBatches.filter(b => b.status === 'Viewed').length,
    successRate: processedBatches.length > 0
      ? Math.round((processedBatches.filter(b => b.status === 'Viewed').length / processedBatches.length) * 100)
      : 0
  }

  const fetchDraftPOs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('statuses', 'Draft');
      const response = await fetch(`/api/purchase-orders?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch purchase orders');
      }
      const data = await response.json();
      const pos = (data.purchaseOrders || data || []).map((po: any) => ({
        ...po,
        date: po.date ? new Date(po.date) : new Date(),
      }));
      setPurchaseOrders(pos);
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      setPurchaseOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDraftPOs()

    const parsedBatches = batchesData.map((batch: any) => ({
      ...batch,
      createdAt: new Date(batch.createdAt),
      sentAt: batch.sentAt ? new Date(batch.sentAt) : undefined,
      viewedAt: batch.viewedAt ? new Date(batch.viewedAt) : undefined,
      scheduledFor: batch.scheduledFor ? new Date(batch.scheduledFor) : undefined,
      pos: batch.pos.map((po: any) => ({
        ...po,
        batchedAt: new Date(po.batchedAt),
        date: po.date ? new Date(po.date) : new Date()
      }))
    }))
    setProcessedBatches(parsedBatches)
  }, [fetchDraftPOs])

  const filteredPOs = purchaseOrders.filter((po) => {
    const term = searchTerm.toLowerCase()
    return (
      po.orderNumber.toLowerCase().includes(term) ||
      po.vendor.toLowerCase().includes(term)
    )
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)
  }

  const handleSelectPO = (poId: string, checked: boolean) => {
    if (checked) {
      setSelectedPOs(prev => [...prev, poId])
    } else {
      setSelectedPOs(prev => prev.filter(id => id !== poId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPOs(filteredPOs.map(po => po.id))
    } else {
      setSelectedPOs([])
    }
  }

  const handleBatchSelected = () => {
    const posToAdd = purchaseOrders.filter(po => selectedPOs.includes(po.id))
    const batchedPOs: BatchedPO[] = posToAdd.map(po => ({
      ...po,
      batchedAt: new Date()
    }))

    setCurrentBatch(prev => [...batchedPOs, ...prev])
    setPurchaseOrders(prev => prev.filter(po => !selectedPOs.includes(po.id)))
    setSelectedPOs([])
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (over && over.id === 'batch-droppable') {
      const poToMove = purchaseOrders.find(po => po.id === active.id)
      if (poToMove) {
        const batchedPO: BatchedPO = { ...poToMove, batchedAt: new Date() }
        setCurrentBatch(prev => [batchedPO, ...prev])
        setPurchaseOrders(prev => prev.filter(po => po.id !== active.id))
      }
    } else if (over && over.id === 'individual-droppable') {
      const poToMove = purchaseOrders.find(po => po.id === active.id)
      if (poToMove && !individualPO) { // Only allow if no PO is already there
        const batchedPO: BatchedPO = { ...poToMove, batchedAt: new Date() }
        setIndividualPO(batchedPO)
        setPurchaseOrders(prev => prev.filter(po => po.id !== active.id))
      }
    }
  }

  const handleRemoveFromBatch = (poId: string) => {
    const poToRemove = currentBatch.find(po => po.id === poId)
    if (poToRemove) {
      setPurchaseOrders(prev => [poToRemove, ...prev])
      setCurrentBatch(prev => prev.filter(po => po.id !== poId))
    }
  }

  const handleRemoveFromIndividual = () => {
    if (individualPO) {
      setPurchaseOrders(prev => [individualPO, ...prev])
      setIndividualPO(null)
    }
  }

  const handleSinglePOConfirmation = (action: 'send' | 'schedule' | 'individual') => {
    if (action === 'individual') {
      // Move the single PO to individual section
      const singlePO = currentBatch[0]
      setIndividualPO(singlePO)
      setCurrentBatch([])
      setIsSinglePOConfirmationOpen(false)
      toast.success('PO moved to individual section. You can now send it individually.')
    } else {
      // Proceed with batch action
      setIsSinglePOConfirmationOpen(false)
      if (action === 'send') {
        setIsSendModalOpen(true)
      } else if (action === 'schedule') {
        setIsScheduleModalOpen(true)
      }
    }
  }

  const handleSendBatchClick = () => {
    if (currentBatch.length === 1) {
      setIsSinglePOConfirmationOpen(true)
    } else {
      setIsSendModalOpen(true)
    }
  }

  const handleScheduleBatchClick = () => {
    if (currentBatch.length === 1) {
      setIsSinglePOConfirmationOpen(true)
    } else {
      setIsScheduleModalOpen(true)
    }
  }

  const handleSendIndividual = async () => {
    if (!individualPO) return;
    toast.loading(`Sending PO ${individualPO.orderNumber}...`);
    try {
      const response = await fetch(`/api/purchase-orders/${individualPO.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'Sent',
          recipientEmail: sendEmail 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send individual PO');
      }
      
      toast.success(`Individual PO ${individualPO.orderNumber} sent successfully!`);
      setIndividualPO(null);
      setIsSendIndividualModalOpen(false);
    } catch (error) {
      console.error('Error sending individual PO:', error);
      toast.error(`Error sending individual PO: ${error instanceof Error ? error.message : 'Please try again'}`);
    }
  }

  const handleSendBatch = async () => {
    if (currentBatch.length === 0 || !batchName || !sendEmail) {
      toast.error("Please provide a batch name and recipient email.");
      return;
    }
    
    toast.loading("Sending batch...");
    
    try {
      const purchaseOrderIds = currentBatch.map(po => po.id);
      const response = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purchaseOrderIds,
          name: batchName,
          status: 'Sent',
          recipientEmail: sendEmail,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Failed to send batch');
      }
      
      const newBatch = await response.json();

      // This part is for local state update, you may want to refetch batches instead
      const newProcessedBatch: ProcessedBatch = {
        id: newBatch.id,
        name: newBatch.name,
        pos: currentBatch,
        status: 'Sent',
        createdAt: new Date(newBatch.createdAt),
        sentAt: new Date(newBatch.sentAt),
        totalValue: newBatch.totalValue,
        totalSavings: newBatch.totalSavings,
        poCount: newBatch.poCount,
        recipientEmail: sendEmail,
      };

      setProcessedBatches(prev => [newProcessedBatch, ...prev]);
      setCurrentBatch([]);
      setIsSendModalOpen(false);
      setBatchName('');
      toast.success(`Batch "${newBatch.name}" sent successfully!`);

    } catch (error) {
      console.error('Error sending batch:', error);
      toast.error(`Error sending batch: ${error instanceof Error ? error.message : 'Please try again'}`);
    }
  }

  const handleScheduleIndividual = async () => {
    if (!individualPO || !scheduleDate || !scheduleTime || !scheduleEmail) return;

    const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
    toast.loading(`Scheduling PO ${individualPO.orderNumber}...`);
    
    try {
      const response = await fetch(`/api/purchase-orders/${individualPO.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Scheduled',
          date: scheduledDateTime.toISOString(),
          recipientEmail: scheduleEmail,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to schedule individual PO');
      }
      
      const updatedPO = await response.json();

      // This part is for local state update, you may want to refetch batches instead
      const newProcessedBatch: ProcessedBatch = {
        id: updatedPO.id,
        name: `Scheduled PO ${updatedPO.orderNumber}`,
        pos: [individualPO],
        status: 'Scheduled',
        createdAt: new Date(),
        scheduledAt: new Date(updatedPO.scheduledAt),
        totalValue: individualPO.totalAmount,
        totalSavings: individualPO.totalAmount * (savingsPercentage / 100),
        poCount: 1,
        recipientEmail: scheduleEmail,
      };

      setProcessedBatches(prev => [newProcessedBatch, ...prev]);
      toast.success(`Individual PO ${individualPO.orderNumber} scheduled for ${scheduledDateTime.toLocaleString()}`);
      setIndividualPO(null);
      setIsScheduleIndividualModalOpen(false);
      setScheduleDate("");
      setScheduleTime("");
    } catch (error) {
      console.error('Error scheduling individual PO:', error);
      toast.error(`Error scheduling individual PO: ${error instanceof Error ? error.message : 'Please try again'}`);
    }
  }

  const handleScheduleBatch = async () => {
    if (currentBatch.length === 0 || !scheduleDate || !scheduleTime || !batchName || !scheduleEmail) {
        toast.error("Please provide a batch name, schedule date, time, and recipient email.");
        return;
    }

    const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
    toast.loading("Scheduling batch...");

    try {
        const purchaseOrderIds = currentBatch.map(po => po.id);
        const response = await fetch('/api/batches', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                purchaseOrderIds,
                name: batchName,
                status: 'Scheduled',
                scheduledAt: scheduledDateTime.toISOString(),
                recipientEmail: scheduleEmail,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.details || errorData.error || 'Failed to schedule batch');
        }

        const newBatch = await response.json();
        
        const newProcessedBatch: ProcessedBatch = {
          id: newBatch.id,
          name: newBatch.name,
          pos: currentBatch,
          status: 'Scheduled',
          createdAt: new Date(newBatch.createdAt),
          scheduledAt: new Date(newBatch.scheduledAt),
          totalValue: newBatch.totalValue,
          totalSavings: newBatch.totalSavings,
          poCount: newBatch.poCount,
          recipientEmail: scheduleEmail,
        };
        
        setProcessedBatches(prev => [newProcessedBatch, ...prev]);
        setCurrentBatch([]);
        setIsScheduleModalOpen(false);
        setScheduleDate("");
        setScheduleTime("");
        setBatchName('');
        toast.success(`Batch "${newBatch.name}" scheduled for ${scheduledDateTime.toLocaleString()}`);

    } catch (error) {
        console.error('Error scheduling batch:', error);
        toast.error(`Error scheduling batch: ${error instanceof Error ? error.message : 'Please try again'}`);
    }
  }

  const batchTotal = currentBatch.reduce((sum, po) => sum + po.totalAmount, 0)
  // This is not the active PO, it is the PO that is being dragged over the individual droppable
  const activePO = activeId ? purchaseOrders.find(po => po.id === activeId) : null

  const [uploadState, setUploadState] = useState<'idle' | 'loading' | 'done'>("idle")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const fileType = files[0].type
      if (fileType === 'application/pdf' || fileType === 'image/jpeg' || fileType === 'image/png') {
      setUploadState("loading")
      setTimeout(() => setUploadState("done"), 2000)
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const fileType = files[0].type
      if (fileType === 'application/pdf' || fileType === 'image/jpeg' || fileType === 'image/png') {
      setUploadState("loading")
      setTimeout(() => setUploadState("done"), 2000)
      }
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }


  // For demo, use mock data for batch, lineItems, po, and poList
  const mockBatch = { id: 'BP-003', sentDate: 'Jun 29, 2025', totalPOs: 8, value: '$45,892.14' }
  const mockLineItems = [
    { description: 'Widget A', qty: 2, unitPrice: '$100.00', total: '$200.00' },
    { description: 'Widget B', qty: 1, unitPrice: '$500.00', total: '$500.00' },
    { description: 'Service Fee', qty: 1, unitPrice: '$47.89', total: '$47.89' },
  ]
  const mockPO = {
    id: 'cmcaxzac80005l804vlnp88sz',
    number: 'PO-01-2025-000047',
    property: 'Riverside Commons',
    status: 'Rejected',
    vendor: 'Ferguson Facilities',
    amount: '$5,247.89',
    dateCreated: 'Jun 28, 2025',
    batch: 'BP-003',
  }
  const mockPOIndividual = {
    id: 'cmcaxzac80005l804vlnp88sy',
    number: 'PO-01-2025-000048',
    property: 'Riverside Commons',
    status: 'Rejected',
    vendor: 'Ferguson Facilities',
    amount: '$747.89',
    dateCreated: 'Jun 30, 2025',
    batch: '',
  }
  const mockPOList = [
    { ...mockPO, status: 'Viewed', number: 'PO-01-2025-000047', vendor: 'Ferguson Facilities', dateCreated: 'Jun 28, 2025', id: 'cmcaxzac80005l804vlnp88sz' },
    { ...mockPOIndividual, status: 'Viewed', number: 'PO-01-2025-000048', vendor: 'Ferguson Facilities', dateCreated: 'Jun 30, 2025', id: 'cmcaxzac80005l804vlnp88sy' },
    { id: 'cmcaxzac80005l804vlnp88s3', number: 'PO-01-2025-000049', vendor: 'Acme Supplies', dateCreated: 'Jul 1, 2025', status: 'Viewed' },
    { id: 'cmcaxzac80005l804vlnp88s4', number: 'PO-01-2025-000050', vendor: 'Widget World', dateCreated: 'Jul 2, 2025', status: 'Draft' }, // not viewed
  ]

  const [matchScenario, setMatchScenario] = useState<'match' | 'manual'>('match')

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="container mx-auto px-4 py-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                Scout Enterprise Workbench
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Synchronize purchase orders between Scout and Property Management Systems
              </p>
            </div>
          </div>

          <Card className="mb-4">
            <CardHeader className="select-none py-2 pb-1">
              <CardTitle className="flex items-center justify-between text-sm font-medium">
                <div className="flex items-center space-x-2">
                  <span>Active PO</span>
                </div>

              </CardTitle>
            </CardHeader> 
            <CardContent className={`py-2 transition-all duration-300`}>
            <ActivePO onUpdate={fetchDraftPOs} />
            </CardContent>
          </Card>


         

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 select-none">
            {/* Purchase Orders */}
            <Card className="lg:col-span-2">
              <CardHeader className="select-none">
                <div className="flex items-center justify-between">
                  <CardTitle>Purchase Order Pipeline</CardTitle>
                  <div className="flex items-center space-x-2">
                    {selectedPOs.length > 0 && (
                      <>
                        <Button onClick={handleBatchSelected} size="sm">
                          Batch Selected ({selectedPOs.length})
                        </Button>
                        <Button onClick={() => setSelectedPOs([])} variant="outline" size="sm">
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <Input
                    type="text"
                    placeholder="Search purchase orders..."
                    className="pl-10 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent className="h-[500px] select-none">
                {filteredPOs.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center select-none">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">No purchase orders found</p>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col">
                    <div className="flex items-center space-x-2 pb-2 border-b mb-2 flex-shrink-0">
                      <Checkbox
                        checked={selectedPOs.length === filteredPOs.length && filteredPOs.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                      <span className="text-sm font-medium">Select All ({filteredPOs.length})</span>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2">
                      <AnimatePresence mode="popLayout">
                        <div className="space-y-2">
                          {filteredPOs.map((po) => (
                            <motion.div
                              key={po.id}
                              layout
                              initial={{ opacity: 0, y: -20, scale: 0.95 }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                transition: {
                                  duration: 0.3,
                                  ease: "easeOut",
                                  layout: { duration: 0.2 }
                                }
                              }}
                              exit={{
                                opacity: 0,
                                y: -10,
                                scale: 0.95,
                                transition: { duration: 0.2, ease: "easeIn" }
                              }}
                            >
                              <DraggablePOItem
                                po={po}
                                isSelected={selectedPOs.includes(po.id)}
                                onSelect={(checked) => handleSelectPO(po.id, checked)}
                                formatCurrency={formatCurrency}
                                savingsPercentage={savingsPercentage}
                                router={router}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Workbench</h3>

                {/* Send  PO */}
                <Card className="mb-4">
                  <CardHeader className="select-none py-2 pb-1">
                    <CardTitle className="flex items-center justify-between text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <span>Send PO</span>
                      </div>
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 text-xs px-2 py-0.5">
                        {individualPO ? '1 PO' : '0 POs'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className={`py-2 transition-all duration-300 ${individualPO ? 'h-40' : 'h-32'}`}>
                    <DroppableArea id="individual-droppable" activeId={activeId}>
                      <div className="h-full relative select-none">
                        {!individualPO ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className={`flex items-center justify-center h-full border-2 border-dashed rounded-lg transition-all duration-200 ${activeId && !individualPO
                              ? 'border-orange-400 dark:border-orange-500 bg-orange-50/50 dark:bg-orange-900/20 scale-105'
                              : activeId && individualPO
                                ? 'border-red-400 dark:border-red-500 bg-red-50/50 dark:bg-red-900/20'
                                : 'border-gray-300 dark:border-gray-600'
                              }`}
                          >
                            <div className="text-center select-none">
                              <motion.div
                                animate={activeId ? { scale: [1, 1.1, 1] } : {}}
                                transition={{ duration: 0.6, repeat: activeId ? Infinity : 0 }}
                              >
                                <Send className={`h-6 w-6 mx-auto mb-2 transition-colors ${activeId && !individualPO
                                  ? 'text-orange-500'
                                  : activeId && individualPO
                                    ? 'text-red-500'
                                    : 'text-gray-400'
                                  }`} />
                              </motion.div>
                              <p className={`text-xs font-medium transition-colors ${activeId && !individualPO
                                ? 'text-orange-600 dark:text-orange-400'
                                : activeId && individualPO
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-gray-600 dark:text-gray-400'
                                }`}>
                                {activeId && !individualPO
                                  ? 'Drop here to send immediately'
                                  : activeId && individualPO
                                    ? 'Already has a PO - remove first'
                                    : 'Drag PO here'
                                }
                              </p>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="h-full flex flex-col">
                            <div className="flex-1 mb-2 min-h-0">
                              <div className="h-full overflow-hidden">
                                <AnimatedBatchItem
                                  po={individualPO}
                                  onRemove={handleRemoveFromIndividual}
                                  formatCurrency={formatCurrency}
                                  router={router}

                                  stackPosition={0}
                                />
                              </div>
                            </div>

                            <div className="border-t pt-2 flex-shrink-0 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-900 dark:text-gray-100 text-sm">Amount:</span>
                                <span className="font-bold text-sm text-gray-900 dark:text-gray-100">
                                  {formatCurrency(individualPO.totalAmount / 100)}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <Dialog open={isSendIndividualModalOpen} onOpenChange={setIsSendIndividualModalOpen}>
                                  <DialogTrigger asChild>
                                    <Button
                                      className="w-full bg-orange-600 hover:bg-orange-700 text-white h-8 text-sm"
                                    >
                                      <Send className="h-3 w-3 mr-2" />
                                      Send Now
                                    </Button>
                                  </DialogTrigger>
                                  <EnhancedSendIndividualModal
                                    sendEmail={sendEmail}
                                    setSendEmail={setSendEmail}
                                    individualPO={individualPO}
                                    formatCurrency={formatCurrency}
                                    savingsPercentage={savingsPercentage}
                                    setIsSendIndividualModalOpen={setIsSendIndividualModalOpen}
                                    handleSendIndividual={handleSendIndividual}
                                  />
                                </Dialog>
                                <Dialog open={isScheduleIndividualModalOpen} onOpenChange={setIsScheduleIndividualModalOpen}>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="w-full h-8 text-sm"
                                    >
                                      <Calendar className="h-3 w-3 mr-2" />
                                      Schedule
                                    </Button>
                                  </DialogTrigger>
                                  {individualPO && <SimplifiedSchedulePOModal
                                    scheduleDate={scheduleDate}
                                    setScheduleDate={setScheduleDate}
                                    scheduleTime={scheduleTime}
                                    setScheduleTime={setScheduleTime}
                                    scheduleEmail={scheduleEmail}
                                    setScheduleEmail={setScheduleEmail}
                                    setIsScheduleModalOpen={setIsScheduleIndividualModalOpen}
                                    handleScheduleBatch={handleScheduleIndividual}
                                  />}
                                </Dialog>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </DroppableArea>
                  </CardContent>
                </Card>

                {/* Send Batch */}
                <Card>
                  <CardHeader className="select-none py-3">
                    <CardTitle className="flex items-center justify-between text-base">
                      <div className="flex items-center space-x-2">
                        <span>Send Batch</span>
                      </div>
                      <Badge variant="secondary">{currentBatch.length} POs</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-[400px] py-3">
                    <DroppableArea id="batch-droppable" activeId={activeId}>
                      <div className="h-full relative select-none">
                        {currentBatch.length === 0 ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className={`flex items-center justify-center h-full border-2 border-dashed rounded-lg transition-all duration-200 ${activeId
                              ? 'border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 scale-105'
                              : 'border-gray-300 dark:border-gray-600'
                              }`}
                          >
                            <div className="text-center select-none">
                              <motion.div
                                animate={activeId ? { scale: [1, 1.1, 1] } : {}}
                                transition={{ duration: 0.6, repeat: activeId ? Infinity : 0 }}
                              >
                                <FileText className={`h-8 w-8 mx-auto mb-3 transition-colors ${activeId ? 'text-blue-500' : 'text-gray-400'
                                  }`} />
                              </motion.div>
                              <p className={`text-sm transition-colors ${activeId
                                ? 'text-blue-600 dark:text-blue-400 font-medium'
                                : 'text-gray-600 dark:text-gray-400'
                                }`}>
                                {activeId
                                  ? 'Drop here to add to batch'
                                  : 'Drag purchase orders here to create a batch'
                                }
                              </p>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="h-full flex flex-col">
                            <div className="flex-1 overflow-y-auto mb-4 pr-2">
                              <AnimatePresence mode="popLayout">
                                <div className="space-y-3">
                                  {currentBatch.map((po, index) => (
                                    <AnimatedBatchItem
                                      key={po.id}
                                      po={po}
                                      onRemove={() => handleRemoveFromBatch(po.id)}
                                      formatCurrency={formatCurrency}
                                      router={router}
                                      stackPosition={index}
                                    />
                                  ))}
                                </div>
                              </AnimatePresence>
                            </div>

                            <div className="border-t pt-4 flex-shrink-0">
                              <div className="flex justify-between items-center mb-3">
                                <span className="font-medium text-gray-900 dark:text-gray-100">Total:</span>
                                <span className="font-bold text-lg text-gray-900 dark:text-gray-100">
                                  {formatCurrency(batchTotal / 100)}
                                </span>
                              </div>
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-sm text-green-600">Savings:</span>
                                <span className="font-bold text-sm text-green-600">
                                  {formatCurrency((batchTotal / 100) * savingsPercentage / 100)}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <Button
                                  className="w-full"
                                  disabled={currentBatch.length === 0}
                                  onClick={handleSendBatchClick}
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Send Batch
                                </Button>

                                <Button
                                  variant="outline"
                                  className="w-full"
                                  disabled={currentBatch.length === 0}
                                  onClick={handleScheduleBatchClick}
                                >
                                  <Calendar className="h-4 w-4 mr-2" />
                                  Schedule
                                </Button>
                              </div>

                              {/* Send Batch Modal */}
                              <Dialog open={isSendModalOpen} onOpenChange={setIsSendModalOpen}>
                                <EnhancedSendBatchModal
                                  sendEmail={sendEmail}
                                  setSendEmail={setSendEmail}
                                  batchName={batchName}
                                  setBatchName={setBatchName}
                                  currentBatch={currentBatch}
                                  formatCurrency={formatCurrency}
                                  batchTotal={batchTotal}
                                  savingsPercentage={savingsPercentage}
                                  setIsSendModalOpen={setIsSendModalOpen}
                                  handleSendBatch={handleSendBatch}
                                />
                              </Dialog>

                              {/* Schedule Batch Modal */}
                              <Dialog open={isScheduleModalOpen} onOpenChange={setIsScheduleModalOpen}>
                                <EnhancedScheduleBatchModal
                                  scheduleDate={scheduleDate}
                                  setScheduleDate={setScheduleDate}
                                  scheduleTime={scheduleTime}
                                  setScheduleTime={setScheduleTime}
                                  scheduleEmail={scheduleEmail}
                                  setScheduleEmail={setScheduleEmail}
                                  batchName={batchName}
                                  setBatchName={setBatchName}
                                  currentBatch={currentBatch}
                                  formatCurrency={formatCurrency}
                                  batchTotal={batchTotal}
                                  savingsPercentage={savingsPercentage}
                                  setIsScheduleModalOpen={setIsScheduleModalOpen}
                                  handleScheduleBatch={handleScheduleBatch}
                                />
                              </Dialog>
                            </div>
                          </div>
                        )}
                      </div>
                    </DroppableArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Find Rejected PO Section */}
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Find Rejected PO</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Upload a rejected PO to find its original batch and details.
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {uploadState === 'idle' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div
                  className="relative flex flex-col items-center justify-center w-full p-8 py-10 border-2 border-dashed rounded-lg cursor-pointer group hover:border-primary bg-background"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={handleClick}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,image/jpeg,image/png"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-full">
                      <Upload className="w-6 h-6 text-primary" />
                    </div>
                    <p className="font-semibold text-foreground">Click to upload or drag & drop</p>
                    <p className="text-sm text-muted-foreground">PDF or Image (JPG, PNG)</p>
                  </div>
                </div>
                <div className="flex flex-col rounded-lg bg-muted/40">
                  <div className="p-4 border-b">
                    <h3 className="font-semibold text-foreground">Matching PO Details</h3>
                  </div>
                  <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-foreground/5 rounded-full">
                      <Search className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="font-semibold text-muted-foreground">Upload a file to start matching...</p>
                  </div>
                </div>
                </div>
              )}
              {uploadState === "loading" && <AILoading />}
              {uploadState === "done" && (
                <>
                  <Tabs value={matchScenario} onValueChange={v => setMatchScenario(v as 'match' | 'manual')} className="mb-4">
                    <TabsList>
                      <TabsTrigger value="match">Individual Match</TabsTrigger>
                      <TabsTrigger value="manual">Manual Link</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  {matchScenario === "match" && (
                    <IndividualMatchResultCard po={mockPOIndividual} lineItems={mockLineItems} rejectionReason="Missing line item documentation. Please resubmit." />
                  )}
                  {matchScenario === "manual" && (
                    <ManualLinkPO poList={mockPOList.filter(po => po.status === 'Viewed')} />
                  )}
                </>
              )}
          </CardContent>
        </Card>
      </div>

      {/* Single PO Confirmation Dialog */}
      <Dialog open={isSinglePOConfirmationOpen} onOpenChange={setIsSinglePOConfirmationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Single Purchase Order in Batch</DialogTitle>
            <DialogDescription>
              You have only one purchase order in your batch. Would you prefer to send it individually instead?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {currentBatch.length === 1 && (
              <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">
                    {currentBatch[0].orderNumber}
                  </h4>
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(currentBatch[0].totalAmount / 100)}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {currentBatch[0].vendor}
                </div>
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => handleSinglePOConfirmation('send')}
              >
                Send as Batch
              </Button>
              <Button
                onClick={() => handleSinglePOConfirmation('individual')}
                className="bg-orange-600 hover:bg-orange-700"
              >
                Send Individually
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Drag Overlay */}
      <DragOverlay>
        {activePO ? (
          <div className="flex items-center p-4 rounded-lg transition-colors group select-none w-full bg-background border border-gray-200 dark:border-transparent dark:shadow-lg dark:shadow-gray-900/50">
            {/* Checkbox */}
            <div className="flex items-center justify-center mr-4 cursor-pointer">
              <Checkbox
                checked={false}
                className="opacity-50"
                disabled
              />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex items-center">
              {/* Left Section - PO Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3 mb-1">
                  {/* PO Number */}
                  <h4 className="font-bold text-gray-900 dark:text-gray-100 text-base">
                    {activePO.orderNumber}
                  </h4>

                  {/* Property Badge */}
                  <Badge
                    variant="secondary"
                    className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 text-xs font-medium rounded-full"
                  >
                    {activePO.propertyName || 'No Property'}
                  </Badge>
                </div>

                {/* Vendor and Date */}
                <div className="space-y-0.5">
                  <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                    {activePO.vendor}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(activePO.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>

              {/* Right Section - Amount and Savings */}
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {formatCurrency(activePO.totalAmount / 100)}
                </div>
                <div className="inline-flex items-center bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-600 px-2 py-1 rounded-full text-xs font-medium">
                  {formatCurrency((activePO.totalAmount / 100) * savingsPercentage / 100)} saved
                </div>
              </div>
            </div>

            {/* Overflow Menu */}
            <div className="ml-4">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full opacity-50"
                disabled
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default function EnterprisePurchaseOrdersPage() {
  return (
    <SavingsProvider>
      <DashboardContent />
    </SavingsProvider>
  )
} 