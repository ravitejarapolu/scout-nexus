
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const batchesToUpdate = await prisma.batch.findMany({
    where: {
        poCount: 0
    },
    include: {
      purchaseOrders: {
        select: {
          totalAmount: true,
          savings: true,
        },
      },
    },
  });

  if (batchesToUpdate.length === 0) {
    console.log('No batches to update. All analytics are up to date.');
    return;
  }

  console.log(`Found ${batchesToUpdate.length} batches to backfill.`);

  for (const batch of batchesToUpdate) {
    const poCount = batch.purchaseOrders.length;
    const totalValue = batch.purchaseOrders.reduce((sum, po) => sum + (po.totalAmount || 0), 0);
    const totalSavings = batch.purchaseOrders.reduce((sum, po) => sum + (po.savings || 0), 0);

    await prisma.batch.update({
      where: { id: batch.id },
      data: {
        poCount,
        totalValue,
        totalSavings,
      },
    });

    console.log(`Updated batch ${batch.id} with:
- PO Count: ${poCount}
- Total Value: ${totalValue}
- Total Savings: ${totalSavings}`);
  }

  console.log('Backfill complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 