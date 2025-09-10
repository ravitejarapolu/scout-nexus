import { NextResponse } from 'next/server'
import { Prisma, PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function safeCreateDate(dateString: string | undefined | null): Date {
  if (!dateString) throw new Error('Date string is required but was not provided.');
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date format provided: "${dateString}"`);
  }
  return date;
}

function safeCreateOptionalDate(dateString: string | undefined | null): Date | null {
  if (!dateString) return null;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

function safeParseCount(value: any): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return Math.round(value);
  if (typeof value === 'string') {
    // Remove currency symbols, commas, and other non-numeric characters
    const cleanedValue = value.replace(/[^0-9.-]+/g, "");
    const num = parseInt(cleanedValue, 10);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}



// Type for the incoming request body - updated to be more flexible
interface LineItemPayload {
  id?: string;
  sku: string;
  price: number | string;
  description: string;
  uom: string;
  glcode?: string | null;
  glDescription?: string | null;
  unitNumber?: string | null;
  non_taxable: boolean;
  quantity: number | string;
}

interface PurchaseOrderPayload {
  id?: string; // Optional for new POs
  date: string;
  orderDate: string;
  reportDate?: string | null;
  totalAmount: number | string;
  vendor: string;
  items: number | string;
  propertyId: string;
  locationId?: string; // Optional locationId for PO generation
  propertyName: string;
  createdBy: string;
  approvedBy?: string | null;
  notes?: string | null;
  company: string;
  wtn?: string | null;
  orderNumber?: string; // Generated for new POs
  orderStatus: string;
  orderedBy: string;
  supplier: string;
  ledgerType?: string | null;
  subtotal: number | string;
  savings?: number | string;
  shipping: number | string;
  tax: number | string;
  grandTotal: number | string;
  buyerNotes?: string | null;
  mirn?: string | null;
  orderRouting?: Prisma.JsonValue;
  orderHistory?: Prisma.JsonValue;
  invoiceDetails?: Prisma.JsonValue;
  shippingInfo?: Prisma.JsonValue;
  propertyInfo?: Prisma.JsonValue;
  supplierInfo?: Prisma.JsonValue;
  lineItems: LineItemPayload[];
}

const generatePOID = async (locationIdOrPropertyId: string) => {
  const year = new Date().getFullYear().toString();
  try {
    // Get the last order number for this location/property and year
    const lastPO = await prisma.purchaseOrder.findFirst({
      where: {
        orderNumber: {
          startsWith: `PO-${locationIdOrPropertyId}-${year}-`
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        orderNumber: true
      }
    });

    let nextNumber = 1;
    if (lastPO && lastPO.orderNumber) {
      // Extract the number from the last PO
      const parts = lastPO.orderNumber.split('-');
      const lastNumber = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    const paddedCount = nextNumber.toString().padStart(6, '0');
    const newOrderNumber = `PO-${locationIdOrPropertyId}-${year}-${paddedCount}`;
    
    // Double-check uniqueness
    const exists = await prisma.purchaseOrder.findUnique({
      where: { orderNumber: newOrderNumber }
    });
    
    if (exists) {
      // If it somehow exists, add timestamp to ensure uniqueness
      return `PO-${locationIdOrPropertyId}-${year}-${paddedCount}-${Date.now()}`;
    }
    
    return newOrderNumber;
  } catch (error) {
    console.error('🔴 API Error generating PO ID:', error);
    // Fallback with timestamp to ensure uniqueness
    return `PO-${locationIdOrPropertyId}-${year}-${Date.now()}`;
  }
};

export async function POST(request: Request) {
  console.log('🔵 API: Purchase Order POST request received')

  try {
    const { lineItems, ...poData }: PurchaseOrderPayload = await request.json()
    console.log('🔵 API: Request body parsed successfully', {
      poId: poData.id,
      status: poData.orderStatus,
      itemsCount: lineItems?.length,
    })

    // Check if there's an active PO only if we're creating a new PO with "Active" status
    if (!poData.id && poData.orderStatus === 'Active') {
      const existingActivePO = await prisma.purchaseOrder.findFirst({
        where: {
          orderStatus: 'Active' as any,
          is_deleted: false,
          propertyId: poData.propertyId, // Check for same property
        } as any,
        select: {
          id: true,
          orderNumber: true,
          propertyName: true,
          totalAmount: true,
          items: true,
        } as any
      });

      if (existingActivePO) {
        return NextResponse.json(
          {
            success: false,
            message: 'An active purchase order already exists',
            existingPO: {
              id: existingActivePO.id,
              orderNumber: existingActivePO.orderNumber,
              propertyName: existingActivePO.propertyName,
              totalAmount: existingActivePO.totalAmount,
              items: existingActivePO.items,
            },
            requiresAction: true,
            actions: ['merge', 'overwrite', 'cancel']
          },
          { status: 409 } // Conflict status
        );
      }
    }

    // Use locationId for PO generation if available, otherwise use propertyId
    const idForPOGeneration = poData.locationId || poData.propertyId
    const orderNumber = await generatePOID(idForPOGeneration)
    console.log('🔵 API: Order number generated', {
      orderNumber: orderNumber,
    })

    const createdPurchaseOrder = await prisma.$transaction(async (tx) => {
      try {
        const newPurchaseOrderData: Prisma.PurchaseOrderCreateInput = {
          date: safeCreateDate(poData.date),
          orderDate: safeCreateDate(poData.orderDate),
          reportDate: safeCreateOptionalDate(poData.reportDate),
          totalAmount: Number(poData.totalAmount),
          vendor: poData.vendor,
          items: safeParseCount(poData.items),
          propertyId: poData.propertyId,
          propertyName: poData.propertyName,
          createdBy: poData.createdBy,
          approvedBy: poData.approvedBy,
          notes: poData.notes,
          company: poData.company,
          wtn: poData.wtn,
          orderNumber: orderNumber,
          orderStatus: poData.orderStatus as any,
          orderedBy: poData.orderedBy,
          supplier: poData.supplier,
          ledgerType: poData.ledgerType,
          subtotal: Number(poData.subtotal),
          savings: Number(poData.savings || 0),
          shipping: Number(poData.shipping),
          tax: Number(poData.tax),
          grandTotal: Number(poData.grandTotal),
          buyerNotes: poData.buyerNotes,
          mirn: poData.mirn,
          orderHistory: poData.orderHistory || [],
          orderRouting: Array.isArray(poData.orderRouting) ? poData.orderRouting : [poData.orderRouting || {}],
          invoiceDetails: poData.invoiceDetails || {},
          shippingInfo: poData.shippingInfo || {},
          propertyInfo: poData.propertyInfo || {},
          supplierInfo: poData.supplierInfo || {},
          lineItems: {
            create: lineItems.map((item) => ({
              sku: item.sku,
              price: Number(item.price),
              description: item.description,
              uom: item.uom,
              glcode: item.glcode || '',
              glDescription: item.glDescription || '',
              unitNumber: item.unitNumber || '',
              non_taxable: item.non_taxable,
              quantity: safeParseCount(item.quantity),
            })),
          },
        };

        // Log the exact object being sent to Prisma
        console.log("🔵 API: Data object being sent to Prisma.create:", JSON.stringify(newPurchaseOrderData, null, 2));
        
        const po = await tx.purchaseOrder.create({
          data: newPurchaseOrderData,
          include: {
            lineItems: true,
          },
        })
        return po
      } catch (error) {
        // Log any synchronous error during data preparation
        console.error('🔴 API Error during data preparation for Prisma:', error);
        throw error; // Re-throw to be caught by the outer catch block
      }
    })

    console.log('🔵 API: Created purchase order in database successfully')

    return NextResponse.json({
      purchaseOrder: createdPurchaseOrder,
      success: true,
      message: 'Purchase order saved successfully',
    })
  } catch (error: any) {
    console.error('🔴 API Error creating purchase order:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to save purchase order',
        error:
          error.code === 'P2002'
            ? `A purchase order with this order number already exists.`
            : error.message || 'Unknown error',
      },
      { status: 500 },
    )
  }
}

export async function PATCH(request: Request) {
  console.log('🔵 API: Purchase Order PATCH request received')

  try {
    const { lineItems, ...poData }: PurchaseOrderPayload = await request.json()
    const poId = poData.id
    if (!poId) {
      throw new Error("Purchase Order ID is required for updating.")
    }

    console.log('🔵 API: Request body parsed successfully', {
      poId: poId,
      status: poData.orderStatus,
      itemsCount: lineItems?.length,
    })

    const updatedPurchaseOrder = await prisma.$transaction(async (tx) => {
      // 1. Delete existing line items for this PO
      await tx.lineItem.deleteMany({
        where: { purchaseOrderId: poId },
      })

      // 2. Update the purchase order and create new line items
      const purchaseOrderUpdateData: Prisma.PurchaseOrderUpdateInput = {
        date: safeCreateDate(poData.date),
        orderDate: safeCreateDate(poData.orderDate),
        reportDate: safeCreateOptionalDate(poData.reportDate),
        totalAmount: Number(poData.totalAmount),
        vendor: poData.vendor,
        items: safeParseCount(poData.items),
        propertyId: poData.propertyId,
        propertyName: poData.propertyName,
        createdBy: poData.createdBy,
        approvedBy: poData.approvedBy,
        notes: poData.notes,
        company: poData.company,
        wtn: poData.wtn,
        orderNumber: poData.orderNumber,
                  orderStatus: poData.orderStatus as any,
        orderedBy: poData.orderedBy,
        supplier: poData.supplier,
        ledgerType: poData.ledgerType,
        subtotal: Number(poData.subtotal),
        savings: Number(poData.savings || 0),
        shipping: Number(poData.shipping),
        tax: Number(poData.tax),
        grandTotal: Number(poData.grandTotal),
        buyerNotes: poData.buyerNotes,
        mirn: poData.mirn,
        orderHistory: poData.orderHistory || [],
        orderRouting: Array.isArray(poData.orderRouting) ? poData.orderRouting : [poData.orderRouting || {}],
        invoiceDetails: poData.invoiceDetails || {},
        shippingInfo: poData.shippingInfo || {},
        propertyInfo: poData.propertyInfo || {},
        supplierInfo: poData.supplierInfo || {},
        lineItems: {
          create: lineItems.map((item) => ({
            sku: item.sku,
            price: Number(item.price),
            description: item.description,
            uom: item.uom,
            glcode: item.glcode || '',
            glDescription: item.glDescription || '',
            unitNumber: item.unitNumber || '',
            non_taxable: item.non_taxable,
            quantity: safeParseCount(item.quantity),
          })),
        },
      };

      const result = await tx.purchaseOrder.update({
        where: { id: poId },
        data: purchaseOrderUpdateData,
        include: {
          lineItems: true,
        },
      })
      return result
    })

    console.log('🔵 API: Updated purchase order in database successfully')

    return NextResponse.json({
      success: true,
      message: 'Purchase order updated successfully',
      updatedPO: updatedPurchaseOrder,
    })
  } catch (error: any) {
    console.error('🔴 API Error updating purchase order:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update purchase order',
        error: error.message || 'Unknown error',
      },
      { status: 500 },
    )
  }
} 

// Helper function to merge line items
async function mergeLineItems(existingPOId: string, newLineItems: LineItemPayload[]) {
  // Get existing line items
  const existingLineItems = await prisma.lineItem.findMany({
    where: {
      purchaseOrderId: existingPOId,
      is_deleted: false,
    }
  });

  // Create a map of existing items by SKU for easier merging
  const itemsBySku = new Map<string, any>();
  
  existingLineItems.forEach(item => {
    itemsBySku.set(item.sku, item);
  });

  // Process new line items
  const itemsToCreate: any[] = [];
  const itemsToUpdate: any[] = [];

  newLineItems.forEach(newItem => {
    const existingItem = itemsBySku.get(newItem.sku);
    
    if (existingItem) {
      // Update existing item - increase quantity
      itemsToUpdate.push({
        id: existingItem.id,
        quantity: existingItem.quantity + safeParseCount(newItem.quantity),
        price: Number(newItem.price), // Update price to latest
      });
    } else {
      // Add new item
      itemsToCreate.push({
        sku: newItem.sku,
        price: Number(newItem.price),
        description: newItem.description,
        uom: newItem.uom,
        glcode: newItem.glcode || '',
        glDescription: newItem.glDescription || '',
        unitNumber: newItem.unitNumber || '',
        non_taxable: newItem.non_taxable,
        quantity: safeParseCount(newItem.quantity),
      });
    }
  });

  return { itemsToCreate, itemsToUpdate };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const propertyId = searchParams.get('propertyId')
    const status = searchParams.get('status')
    const statuses = searchParams.get('statuses')?.split(',') // Multiple statuses
    const searchTerm = searchParams.get('searchTerm')
    const sortBy = searchParams.get('sortBy') || 'orderDate'
    const sortDirection = searchParams.get('sortDirection') || 'desc'
    const isBatched = searchParams.get('isBatched')
    
    // Build where clause based on query parameters
    const whereClause: any = {}
    
    // Note: batchId field was removed - all POs are now individual
    // if (isBatched === 'false') {
    //   whereClause.batchId = null
    // } else if (isBatched === 'true') {
    //   whereClause.batchId = { not: null }
    // }

    if (propertyId) {
      whereClause.propertyId = propertyId
    }
    
    // Handle multiple statuses or single status
    if (statuses && statuses.length > 0) {
      whereClause.orderStatus = { in: statuses }
    } else if (status) {
      whereClause.orderStatus = status
    }
    
    // Search functionality
    if (searchTerm) {
      whereClause.OR = [
        {
          id: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        {
          vendor: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        {
          propertyName: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        }
      ]
    }
    
    // Build orderBy clause
    const orderByClause: any = {}
    switch (sortBy) {
      case 'date':
      case 'orderDate':
        orderByClause.orderDate = sortDirection
        break
      case 'amount':
      case 'totalAmount':
        orderByClause.totalAmount = sortDirection
        break
      case 'status':
        orderByClause.orderStatus = sortDirection
        break
      default:
        orderByClause.orderDate = 'desc'
    }
    
    const purchaseOrders = await prisma.purchaseOrder.findMany({
      where: {
        ...whereClause,
        is_deleted: false, // Only fetch non-deleted records
      } as any,
      include: {
        lineItems: {
          where: {
            is_deleted: false, // Only fetch non-deleted line items
          } as any,
        },
      },
      orderBy: orderByClause
    })

    // Map orderStatus to status for frontend compatibility
    const responseData = purchaseOrders.map(po => ({
      ...po,
      status: po.orderStatus,
    }))

    // Calculate status counts based on the request type
    let statusCounts: any = {}
    
    // Determine if this is an invoice request or PO request based on statuses
    const invoiceStatuses = ['Review Invoice', 'Clarification Requested']
    const poStatuses = ['Draft', 'Pending', 'Approved', 'Rejected', 'Reopened', 'Waiting']
    const packageStatuses = ['Pending Send', 'Completed']
    
    const requestedStatuses = statuses || []
    const isInvoiceRequest = requestedStatuses.some(status => invoiceStatuses.includes(status))
    const isPORequest = requestedStatuses.some(status => poStatuses.includes(status))
    const isPackageRequest = requestedStatuses.some(status => packageStatuses.includes(status))
    
    if (isInvoiceRequest && !isPORequest) {
      // Invoice dashboard request
              statusCounts = responseData.reduce(
          (acc, po) => {
            if (invoiceStatuses.includes(po.status)) {
              acc.total++
              if (po.status === 'Review Invoice') {
                acc.review++
              }
              if (po.status === 'Clarification Requested') {
                acc.clarification++
              }
            }
            return acc
          },
          { total: 0, review: 0, clarification: 0 }
        )
      } else if (isPackageRequest) {
        // Package dashboard request
        statusCounts = responseData.reduce(
          (acc, po) => {
            if (packageStatuses.includes(po.status)) {
              acc.total++
              if (po.status === 'Completed') {
                acc.completed++
              }
              if (po.status === 'Pending Send') {
                acc.pendingSend++
              }
            }
            return acc
          },
          { total: 0, completed: 0, pendingSend: 0 }
        )
      } else if (isPORequest || !statuses) {
      // PO dashboard request or no specific statuses
      statusCounts = responseData.reduce(
        (acc, po) => {
          acc.total++
          const status = po.status.toLowerCase().replace(' ', '').replace('for', '')
          switch (po.status) {
            case 'Draft':
              acc.draft++
              break
            case 'Pending':
              acc.pending++
              break
            case 'Approved':
              acc.approved++
              break
            case 'Rejected':
              acc.rejected++
              break
            case 'Reopened':
              acc.reopened++
              break
            case 'Waiting':
              acc.waiting++
              break
          }
          return acc
        },
        { total: 0, draft: 0, pending: 0, approved: 0, rejected: 0, reopened: 0, waiting: 0 }
      )
    }

    return NextResponse.json({
      purchaseOrders: responseData,
      statusCounts,
      total: responseData.length
    })
  } catch (error) {
    console.error('Error fetching purchase orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase orders' },
      { status: 500 }
    )
  }
}