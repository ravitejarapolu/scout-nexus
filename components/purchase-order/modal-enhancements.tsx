import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Send, Calendar } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { DateTimePicker } from "../ui/date-time-picker"

interface BatchedPO {
  id: string
  orderNumber: string
  vendor: string
  totalAmount: number
  propertyName?: string
  batchedAt: Date
  date: string
}

interface EnhancedSendBatchModalProps {
  sendEmail: string
  setSendEmail: (email: string) => void
  batchName: string
  setBatchName: (name: string) => void
  currentBatch: BatchedPO[]
  formatCurrency: (amount: number) => string
  batchTotal: number
  savingsPercentage: number
  setIsSendModalOpen: (open: boolean) => void
  handleSendBatch: () => void
}

interface EnhancedScheduleBatchModalProps {
  scheduleDate: string
  setScheduleDate: (date: string) => void
  scheduleTime: string
  setScheduleTime: (time: string) => void
  scheduleEmail: string
  setScheduleEmail: (email: string) => void
  batchName: string
  setBatchName: (name: string) => void
  currentBatch: BatchedPO[]
  formatCurrency: (amount: number) => string
  batchTotal: number
  savingsPercentage: number
  setIsScheduleModalOpen: (open: boolean) => void
  handleScheduleBatch: () => void
}

interface EnhancedSendIndividualModalProps {
  sendEmail: string
  setSendEmail: (email: string) => void
  individualPO: BatchedPO | null
  formatCurrency: (amount: number) => string
  savingsPercentage: number
  setIsSendIndividualModalOpen: (open: boolean) => void
  handleSendIndividual: () => void
}

interface SimplifiedScheduleBatchModalProps {
  scheduleDate: string
  setScheduleDate: (date: string) => void
  scheduleTime: string
  setScheduleTime: (time: string) => void
  scheduleEmail: string
  setScheduleEmail: (email: string) => void
  setIsScheduleModalOpen: (open: boolean) => void
  handleScheduleBatch: () => void
}


// Enhanced Send Batch Modal Content
export const EnhancedSendBatchModal = ({
  sendEmail,
  setSendEmail,
  batchName,
  setBatchName,
  currentBatch,
  formatCurrency,
  batchTotal,
  savingsPercentage,
  setIsSendModalOpen,
  handleSendBatch
}: EnhancedSendBatchModalProps) => (
  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Send Batch to Accounting</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <div>
        <Label htmlFor="batch-name">Batch Name</Label>
        <Input
          id="batch-name"
          type="text"
          value={batchName}
          onChange={(e) => setBatchName(e.target.value)}
          placeholder="Enter batch name (e.g., Weekly Payment Batch)"
        />
      </div>

      <div>
        <Label htmlFor="send-email">Recipient Email</Label>
        <Select value={sendEmail} onValueChange={setSendEmail}>
          <SelectTrigger>
            <SelectValue placeholder="Select an email" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="accounting@clkmm.com">accounting@clkmm.com</SelectItem>
            <SelectItem value="mike@clkmm.com">mike@clkmm.com</SelectItem>
            <SelectItem value="operations@clkmm.com">operations@clkmm.com</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-background p-4 rounded border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Batch Summary</h3>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">{currentBatch.length} Purchase Orders</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(batchTotal / 100)}</p>
          </div>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {currentBatch.map((po) => (
            <div key={po.id} className="flex items-center justify-between p-3 bg-background rounded border border-gray-200 dark:border-transparent dark:shadow-sm dark:shadow-gray-900/20">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                    {po.orderNumber}
                  </h4>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(po.totalAmount / 100)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {po.vendor}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-500">
                      {new Date(po.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs text-green-600 dark:text-green-400">
                      {formatCurrency((po.totalAmount / 100) * savingsPercentage / 100)} saved
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {po.propertyName || 'No Property'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Savings:</span>
            <span className="text-sm font-semibold text-green-600 dark:text-green-400">
              {formatCurrency(currentBatch.reduce((sum, po) => sum + (po.totalAmount * savingsPercentage / 100), 0) / 100)}
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-sm text-gray-600 dark:text-gray-400">Net Total:</span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(batchTotal / 100)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => setIsSendModalOpen(false)}>
          Cancel
        </Button>
        <Button onClick={handleSendBatch} disabled={!batchName.trim()}>
          <Send className="h-4 w-4 mr-2" />
          Send Now
        </Button>
      </div>
    </div>
  </DialogContent>
);

export const SimplifiedSchedulePOModal = ({
  scheduleDate,
  setScheduleDate,
  scheduleTime,
  setScheduleTime,
  scheduleEmail,
  setScheduleEmail,
  setIsScheduleModalOpen,
  handleScheduleBatch
}: SimplifiedScheduleBatchModalProps) => (
  <DialogContent className="max-w-md">
    <DialogHeader>
      <DialogTitle>When to schedule it?</DialogTitle>
    </DialogHeader>
    <div className="space-y-4 py-4">
      <div>
        <Label htmlFor="schedule-email">Recipient Email</Label>
        <Select value={scheduleEmail} onValueChange={setScheduleEmail}>
          <SelectTrigger>
            <SelectValue placeholder="Select an email" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="accounting@clkmm.com">accounting@clkmm.com</SelectItem>
            <SelectItem value="mike@clkmm.com">mike@clkmm.com</SelectItem>
            <SelectItem value="operations@clkmm.com">operations@clkmm.com</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DateTimePicker 
        date={scheduleDate}
        setDate={setScheduleDate}
        time={scheduleTime}
        setTime={setScheduleTime}
      />
    </div>
    <div className="flex justify-end space-x-2">
      <Button variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleScheduleBatch} disabled={!scheduleDate || !scheduleTime || !scheduleEmail}>
        <Calendar className="h-4 w-4 mr-2" />
        Schedule Send
      </Button>
    </div>
  </DialogContent>
);

// Enhanced Schedule Batch Modal Content
export const EnhancedScheduleBatchModal = ({
  scheduleDate,
  setScheduleDate,
  scheduleTime,
  setScheduleTime,
  scheduleEmail,
  setScheduleEmail,
  batchName,
  setBatchName,
  currentBatch,
  formatCurrency,
  batchTotal,
  savingsPercentage,
  setIsScheduleModalOpen,
  handleScheduleBatch
}: EnhancedScheduleBatchModalProps) => (
  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Schedule Batch Send</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <div>
        <Label htmlFor="batch-name">Batch Name</Label>
        <Input
          id="batch-name"
          type="text"
          value={batchName}
          onChange={(e) => setBatchName(e.target.value)}
          placeholder="Enter batch name (e.g., Weekly Payment Batch)"
        />
      </div>
      <DateTimePicker
        date={scheduleDate}
        setDate={setScheduleDate}
        time={scheduleTime}
        setTime={setScheduleTime}
      />
      <div>
        <Label htmlFor="schedule-email">Recipient Email</Label>
        <Select value={scheduleEmail} onValueChange={setScheduleEmail}>
          <SelectTrigger>
            <SelectValue placeholder="Select an email" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="accounting@clkmm.com">accounting@clkmm.com</SelectItem>
            <SelectItem value="mike@clkmm.com">mike@clkmm.com </SelectItem>
            <SelectItem value="operations@clkmm.com">operations@clkmm.com</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-background p-4 rounded border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Batch Summary</h3>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">{currentBatch.length} Purchase Orders</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(batchTotal / 100)}</p>
          </div>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {currentBatch.map((po) => (
            <div key={po.id} className="flex items-center justify-between p-3 bg-background rounded border border-gray-200 dark:border-transparent dark:shadow-sm dark:shadow-gray-900/20">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                    {po.orderNumber}
                  </h4>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(po.totalAmount / 100)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {po.vendor}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-500">
                      {new Date(po.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs text-green-600 dark:text-green-400">
                      {formatCurrency((po.totalAmount / 100) * savingsPercentage / 100)} saved
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {po.propertyName || 'No Property'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Savings:</span>
            <span className="text-sm font-semibold text-green-600 dark:text-green-400">
              {formatCurrency(currentBatch.reduce((sum, po) => sum + (po.totalAmount * savingsPercentage / 100), 0) / 100)}
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-sm text-gray-600 dark:text-gray-400">Net Total:</span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(batchTotal / 100)}
            </span>
          </div>
        </div>

        {scheduleDate && scheduleTime && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
            <p className="text-sm text-blue-600 dark:text-blue-400">
              Scheduled for: {new Date(`${scheduleDate}T${scheduleTime}`).toLocaleString()}
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
          Cancel
        </Button>
        <Button
          onClick={handleScheduleBatch}
          disabled={!scheduleDate || !scheduleTime || !batchName.trim() || !scheduleEmail}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Schedule Send
        </Button>
      </div>
    </div>
  </DialogContent>
);

// Enhanced Send Individual PO Modal Content
export const EnhancedSendIndividualModal = ({
  sendEmail,
  setSendEmail,
  individualPO,
  formatCurrency,
  savingsPercentage,
  setIsSendIndividualModalOpen,
  handleSendIndividual
}: EnhancedSendIndividualModalProps) => {
  if (!individualPO) return null

  return (
    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Send Individual Purchase Order</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div>
          <Label htmlFor="send-email">Recipient Email</Label>
          <Select value={sendEmail} onValueChange={setSendEmail}>
            <SelectTrigger>
              <SelectValue placeholder="Select an email" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="accounting@clkmm.com">accounting@clkmm.com</SelectItem>
              <SelectItem value="mike@clkmm.com">mike@clkmm.com</SelectItem>
              <SelectItem value="operations@clkmm.com">operations@clkmm.com</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="bg-background p-4 rounded border border-gray-200 dark:border-transparent dark:shadow-md dark:shadow-gray-900/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Purchase Order Details</h3>
            <Badge variant="outline" className="bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
              Individual PO
            </Badge>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-background rounded border border-gray-200 dark:border-transparent dark:shadow-sm dark:shadow-gray-900/20">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-lg text-gray-900 dark:text-gray-100">
                    {individualPO.orderNumber}
                  </h4>
                  <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(individualPO.totalAmount / 100)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {individualPO.vendor}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(individualPO.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-sm text-green-600 dark:text-green-400">
                      {formatCurrency((individualPO.totalAmount / 100) * savingsPercentage / 100)} saved
                    </Badge>
                    <Badge variant="secondary" className="text-sm">
                      {individualPO.propertyName || 'No Property'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Savings:</span>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {formatCurrency((individualPO.totalAmount / 100) * savingsPercentage / 100)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total Amount:</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {formatCurrency(individualPO.totalAmount / 100)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => setIsSendIndividualModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSendIndividual} className="bg-orange-600 hover:bg-orange-700" disabled={!sendEmail}>
            <Send className="h-4 w-4 mr-2" />
            Send Now
          </Button>
        </div>
      </div>
    </DialogContent>
  )
} 