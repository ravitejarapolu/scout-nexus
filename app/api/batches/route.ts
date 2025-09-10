import { NextResponse } from 'next/server';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { purchaseOrderIds, name, status = 'Sent', scheduledAt, recipientEmail } = await request.json();

    if (!purchaseOrderIds || !Array.isArray(purchaseOrderIds) || purchaseOrderIds.length === 0) {
      return NextResponse.json({ error: 'An array of purchaseOrderIds is required.' }, { status: 400 });
    }

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json({ error: 'A non-empty batch name is required.' }, { status: 400 });
    }
    
    if (status === 'Scheduled' && !scheduledAt) {
      return NextResponse.json({ error: 'A scheduledAt date is required for scheduled batches.' }, { status: 400 });
    }

    const newBatch = await prisma.$transaction(async (tx) => {
      const posToUpdate = await tx.purchaseOrder.findMany({
        where: { id: { in: purchaseOrderIds } },
        select: { id: true, orderStatus: true, totalAmount: true, savings: true },
      });

      if (posToUpdate.length !== purchaseOrderIds.length) {
        const foundIds = posToUpdate.map(po => po.id);
        const notFoundIds = purchaseOrderIds.filter(id => !foundIds.includes(id));
        throw new Error(`The following purchase orders could not be found: ${notFoundIds.join(', ')}`);
      }

      const notDraftPos = posToUpdate.filter(po => po.orderStatus !== 'Draft');
      if (notDraftPos.length > 0) {
        throw new Error(`All purchase orders must be in 'Draft' status. The following are not: ${notDraftPos.map(po => po.id).join(', ')}`);
      }

      const poCount = purchaseOrderIds.length;
      const totalValue = posToUpdate.reduce((sum, po) => sum + (po.totalAmount || 0), 0);
      const totalSavings = posToUpdate.reduce((sum, po) => sum + (po.savings || 0), 0);
      
      const batchData: Prisma.BatchCreateInput = {
        name,
        status,
        recipientEmail,
        poCount,
        totalValue,
        totalSavings,
      };

      const poUpdateData: Prisma.PurchaseOrderUpdateManyMutationInput = {
        orderStatus: status,
        recipientEmail,
      };
      
      const now = new Date();

      if (status === 'Sent') {
          batchData.sentAt = now;
          poUpdateData.sentAt = now;
      } else if (status === 'Scheduled') {
          const scheduledDate = new Date(scheduledAt);
          batchData.scheduledAt = scheduledDate;
          poUpdateData.scheduledAt = scheduledDate;
      }

      const batch = await tx.batch.create({ data: batchData });

      await tx.purchaseOrder.updateMany({
        where: { id: { in: purchaseOrderIds } },
        data: { ...poUpdateData, batchId: batch.id, recipientEmail: batchData.recipientEmail },
      });

      return batch;
    });

    const batchWithPOs = await prisma.batch.findUnique({
      where: { id: newBatch.id },
      include: { purchaseOrders: true },
    });

    return NextResponse.json(batchWithPOs, { status: 201 });

  } catch (error) {
    console.error('Failed to create batch:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: 'Failed to create batch.', details: errorMessage }, { status: 500 });
  }
} 

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';

  if (!status || !['Sent', 'Viewed', 'Scheduled'].includes(status)) {
    return NextResponse.json({ error: 'A valid status (Sent, Viewed, or Scheduled) is required.' }, { status: 400 });
  }

  try {
    const orderBy: Prisma.BatchOrderByWithRelationInput = {};

    if (sortBy === 'date') {
        orderBy.createdAt = sortOrder as Prisma.SortOrder;
    } else if (sortBy === 'amount') {
        orderBy.totalValue = sortOrder as Prisma.SortOrder;
    } else {
        orderBy.createdAt = sortOrder as Prisma.SortOrder;
    }

    const batches = await prisma.batch.findMany({
      where: {
        status: status,
      },
      orderBy,
      include: {
        purchaseOrders: true,
      },
    });

    return NextResponse.json(batches, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch batches:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: 'Failed to fetch batches.', details: errorMessage }, { status: 500 });
  }
} 