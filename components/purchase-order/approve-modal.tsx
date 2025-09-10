import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PurchaseOrder } from "@/types"

interface ApproveModalProps {
  isOpen: boolean
  onClose: () => void
  onApprove: (po: PurchaseOrder) => void
  purchaseOrder: PurchaseOrder
  isLoading: boolean
}

export function ApproveModal({ isOpen, onClose, onApprove, purchaseOrder, isLoading }: ApproveModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-muted rounded-full p-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h3 className="text-xl font-semibold text-center mb-2">Approve Purchase Order</h3>
          <p className="text-gray-600 dark:text-gray-300 text-center mb-6">
            Are you sure you want to approve this purchase order? This action cannot be undone.
          </p>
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
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => onApprove(purchaseOrder)}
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
                "Approve"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 