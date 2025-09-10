import { toast } from "sonner"
import React from "react"
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  User, 
  Building2, 
  FileText, 
  ShoppingCart,
  Settings,
  RefreshCw,
  Trash2,
  Edit,
  Plus,
  Download,
  Upload,
  Link,
  Unlink,
  Eye,
  Clock,
  Star
} from "lucide-react"

// Toast types with autocomplete
export type ToastType = 
  | 'success' 
  | 'error' 
  | 'warning' 
  | 'info'
  | 'user'
  | 'property'
  | 'purchase-order'
  | 'product'
  | 'settings'
  | 'sync'
  | 'delete'
  | 'edit'
  | 'add'
  | 'download'
  | 'upload'
  | 'link'
  | 'unlink'
  | 'view'
  | 'time'
  | 'favorite'

// Icon mapping with colors
const toastIcons: Record<ToastType, { icon: React.ComponentType<any>, color: string }> = {
  success: { icon: CheckCircle, color: "text-green-500" },
  error: { icon: XCircle, color: "text-red-500" },
  warning: { icon: AlertTriangle, color: "text-yellow-500" },
  info: { icon: Info, color: "text-blue-500" },
  user: { icon: User, color: "text-purple-500" },
  property: { icon: Building2, color: "text-indigo-500" },
  'purchase-order': { icon: FileText, color: "text-orange-500" },
  product: { icon: ShoppingCart, color: "text-emerald-500" },
  settings: { icon: Settings, color: "text-gray-500" },
  sync: { icon: RefreshCw, color: "text-cyan-500" },
  delete: { icon: Trash2, color: "text-red-500" },
  edit: { icon: Edit, color: "text-blue-500" },
  add: { icon: Plus, color: "text-green-500" },
  download: { icon: Download, color: "text-blue-500" },
  upload: { icon: Upload, color: "text-green-500" },
  link: { icon: Link, color: "text-blue-500" },
  unlink: { icon: Unlink, color: "text-red-500" },
  view: { icon: Eye, color: "text-purple-500" },
  time: { icon: Clock, color: "text-gray-500" },
  favorite: { icon: Star, color: "text-yellow-500" }
}

export interface ToastCardProps {
  user?: string
  action: string
  time?: string
  avatar?: string
  description?: string
  type: ToastType
  action?: {
    label: string
    onClick: () => void
  }
}

// Custom JSX component for card-like toast content
const ToastCardContent: React.FC<Omit<ToastCardProps, 'action'>> = ({
  user,
  action: actionText,
  time,
  avatar,
  description,
  type
}) => {
  const { icon: IconComponent, color } = toastIcons[type]

  return (
    <div className="flex items-center space-x-3">
      <div className="flex-shrink-0">
        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium overflow-hidden">
          {avatar ? (
            <img src={avatar} alt={user} className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <IconComponent className={`h-4 w-4 ${color}`} />
          )}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {user && (
            <p className="text-sm font-medium leading-none text-foreground">
              {user}
            </p>
          )}
          {!avatar && (
            <IconComponent className={`h-3 w-3 ${color}`} />
          )}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
          {actionText}
        </p>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {time && (
        <div className="flex-shrink-0 text-right">
          <p className="text-xs text-muted-foreground">
            {time}
          </p>
        </div>
      )}
    </div>
  )
}

export const toastCard = (props: ToastCardProps) => {
  const { action, ...rest } = props
  
  return toast(<ToastCardContent {...rest} />, {
    action: action ? {
      label: action.label,
      onClick: action.onClick,
    } : undefined,
    duration: 5000,
  })
}

// Convenience functions for different types with autocomplete
export const toastSuccess = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'success' })

export const toastError = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'error' })

export const toastWarning = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'warning' })

export const toastInfo = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'info' })

export const toastUser = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'user' })

export const toastProperty = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'property' })

export const toastPurchaseOrder = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'purchase-order' })

export const toastProduct = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'product' })

export const toastSettings = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'settings' })

export const toastSync = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'sync' })

export const toastDelete = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'delete' })

export const toastEdit = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'edit' })

export const toastAdd = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'add' })

export const toastDownload = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'download' })

export const toastUpload = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'upload' })

export const toastLink = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'link' })

export const toastUnlink = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'unlink' })

export const toastView = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'view' })

export const toastTime = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'time' })

export const toastFavorite = (props: Omit<ToastCardProps, 'type'>) => 
  toastCard({ ...props, type: 'favorite' })

// Activity-specific toast functions with proper typing
export const toastUserActivity = (props: {
  user: string
  action: string
  time: string
  avatar?: string
  description?: string
  type: ToastType
  action?: {
    label: string
    onClick: () => void
  }
}) => toastCard(props)

export const toastPropertyAction = (props: {
  user: string
  action: string
  propertyName?: string
  time?: string
  avatar?: string
  type?: ToastType
  action?: {
    label: string
    onClick: () => void
  }
}) => {
  const description = props.propertyName ? `Property: ${props.propertyName}` : undefined
  return toastCard({
    ...props,
    description,
    time: props.time || new Date().toLocaleTimeString(),
    type: props.type || 'property'
  })
}

export const toastPurchaseOrderAction = (props: {
  user: string
  action: string
  poId?: string
  time?: string
  avatar?: string
  type?: ToastType
  action?: {
    label: string
    onClick: () => void
  }
}) => {
  const description = props.poId ? `PO: ${props.poId}` : undefined
  return toastCard({
    ...props,
    description,
    time: props.time || new Date().toLocaleTimeString(),
    type: props.type || 'purchase-order'
  })
} 