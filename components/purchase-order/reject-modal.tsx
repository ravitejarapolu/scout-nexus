import { X, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PurchaseOrder } from "@/types"

interface RejectModalProps {
  isOpen: boolean
  onClose: () => void
  onReject: (po: PurchaseOrder, reason: string) => void
  purchaseOrder: PurchaseOrder
  isLoading: boolean
  rejectReason: string
  onRejectReasonChange: (reason: string) => void
  errorMessage: string | null
}

export function RejectModal({
  isOpen,
  onClose,
  onReject,
  purchaseOrder,
  isLoading,
  rejectReason,
  onRejectReasonChange,
  errorMessage
}: RejectModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-muted rounded-full p-3">
              <X className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <h3 className="text-xl font-semibold text-center mb-2">Reject Purchase Order</h3>
          <p className="text-gray-600 dark:text-gray-300 text-center mb-4">
            Please provide a reason for rejecting this purchase order.
          </p>
          <div className="mb-4">
            <label htmlFor="reject-reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Reason for Rejection <span className="text-red-500">*</span>
            </label>
            <textarea
              id="reject-reason"
              className="w-full border border-gray-300 rounded-md p-2 text-sm"
              rows={4}
              value={rejectReason}
              onChange={(e) => onRejectReasonChange(e.target.value)}
              placeholder="Enter reason for rejection..."
              disabled={isLoading}
            ></textarea>
            {errorMessage && (
              <p className="text-red-500 text-xs mt-1 flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                {errorMessage}
              </p>
            )}
          </div>
          <div className="flex justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-500 text-white"
              onClick={() => onReject(purchaseOrder, rejectReason)}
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
                "Reject"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 