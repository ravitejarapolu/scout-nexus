import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  CheckCircle,
  File as FileIcon,
  Trash2,
  Edit,
  Plus,
  XCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react"

const formatCurrency = (amount: string) => {
  const numericValue = parseFloat(amount.replace(/[^0-9.-]+/g,""));
  if (isNaN(numericValue)) {
    return amount;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(numericValue);
};

function LineItemDetail({ item }: { item: any }) {
  return (
    <div className="bg-muted/30 p-4 rounded-lg">
      <p className="font-semibold text-foreground mb-3">{item.description}</p>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="space-y-1">
          <p><span className="text-muted-foreground">Qty:</span> {item.qty}</p>
          <p><span className="text-muted-foreground">Ext. Price:</span> <span className="font-medium text-foreground">{formatCurrency(item.extPrice)}</span></p>
          <p><span className="text-muted-foreground">Unit #:</span> {item.unitNumber}</p>
        </div>
        <div className="space-y-1">
          <p><span className="text-muted-foreground">Price:</span> {formatCurrency(item.price)}</p>
          <p><span className="text-muted-foreground">GL Code:</span> {item.glCode}</p>
        </div>
      </div>
    </div>
  )
}

function DiscrepancyItem({
  type,
  title,
  details,
}: {
  type: "success" | "error" | "warning"
  title: string
  details: string
}) {
  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-green-500" />,
    error: <XCircle className="h-5 w-5 text-red-500" />,
    warning: <AlertCircle className="h-5 w-5 text-yellow-500" />,
  }

  return (
    <div className="flex items-start space-x-3">
      <div className="flex-shrink-0">{iconMap[type]}</div>
      <div>
        <p className="font-semibold text-sm text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{details}</p>
      </div>
    </div>
  )
}

function POInfoCard({
  title,
  po,
  lineItems,
  status,
}: {
  title: string
  po: any
  lineItems: any[]
  status: "Rejected" | "Matched"
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {status === "Rejected" ? (
            <Badge variant="destructive">{status}</Badge>
          ) : (
            <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100">{status}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <p className="text-muted-foreground">PO Number:</p>
            <p className="font-medium">{po.number}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Property:</p>
            <p className="font-medium">{po.property}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Vendor:</p>
            <p className="font-medium">{po.vendor}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Amount:</p>
            <p className="font-medium">{formatCurrency(po.amount)}</p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Line Items</h4>
          <div className="space-y-3">
            {lineItems.map((item, index) => (
              <LineItemDetail key={index} item={item} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function IndividualMatchResultCard({ po: propPo }: { po: any, lineItems: any[], rejectionReason?: string }) {
  const router = useRouter();

  // Mock data to match the desired image, overriding passed props for demonstration
  const po = {
    ...propPo,
    number: 'PO-01-2025-000047',
    amount: '$5,247.89',
    vendor: 'Ferguson Facilities',
    property: 'Riverside Commons',
  };

  // Mock data based on the new design
  const uploadedFileName = 'rejected_po_001.pdf';
  const lineItems = [
    {
      description: 'PVC Pipe 1/2" x 10ft',
      qty: 10,
      extPrice: '124.50',
      unitNumber: 'A-101',
      price: '12.45',
      glCode: '6100-001',
    },
    {
      description: 'Copper Fittings Set',
      qty: 3,
      extPrice: '89.99',
      unitNumber: 'B-204',
      price: '29.99',
      glCode: '6100-002',
    },
    {
      description: 'HVAC Filter 20x25x1 (24 pack)',
      qty: 24,
      extPrice: '5033.40',
      unitNumber: 'COMMON',
      price: '209.72',
      glCode: '6200-001',
    },
  ];
  
  const discrepancies = [
      { type: 'success', title: 'Line Items Match', details: 'All 3 line items match exactly' },
      { type: 'success', title: 'Pricing Match', details: `Total amount matches: ${po.amount}` },
      { type: 'error', title: 'Missing Signature', details: 'Vendor approval signature missing on page 2' },
      { type: 'warning', title: 'Date Discrepancy', details: 'Created date differs by 1 day' },
  ] as const;

  const rejectionReason = 'Missing vendor approval signature on page 2. Please resubmit with complete documentation.';


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Alert variant="default" >
          <CheckCircle className="h-5 w-5 text-green-500" />
          <AlertTitle className="font-semibold text-green-700">File Uploaded Successfully</AlertTitle>
          <AlertDescription className="text-green-700">{uploadedFileName}</AlertDescription>
        </Alert>
        <Alert variant="default" >
          <CheckCircle className="h-5 w-5 text-green-500" />
          <AlertTitle className="font-semibold text-green-700">PO Match Found!</AlertTitle>
          <AlertDescription className="text-green-700">Original PO located in system</AlertDescription>
        </Alert>
      </div>

      <div className="flex w-full items-center gap-4">
        <Button className="flex-1 text-red-700 hover:text-red-700" variant="outline"  >
          <Trash2 className="mr-2 h-4 w-4" /> Delete
        </Button>
        <Button className="flex-1 h-12" variant="default">
          <Edit className="mr-2 h-4 w-4" /> Edit Items
        </Button>
        <Button className="flex-1" variant="outline">
          <Plus className="mr-2 h-4 w-4" /> Add to Pipeline
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <POInfoCard title="Uploaded PO (Rejected)" po={po} lineItems={lineItems} status="Rejected" />
        <POInfoCard title="Original PO (System Match)" po={po} lineItems={lineItems} status="Matched" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Discrepancies Analysis</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {discrepancies.map((item, index) => (
            <DiscrepancyItem key={index} {...item} />
          ))}
        </CardContent>
      </Card>
      
      <Alert variant="destructive" >
          <AlertCircle className="h-5 w-5 text-red-500" />
          <AlertTitle className="font-semibold text-red-800">Rejection Reason</AlertTitle>
          <AlertDescription className="text-red-700">
            {rejectionReason}
          </AlertDescription>
      </Alert>
    </div>
  )
} 