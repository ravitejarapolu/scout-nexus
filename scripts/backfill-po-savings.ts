
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const purchaseOrdersToUpdate = await prisma.purchaseOrder.findMany({
    where: {
      savings: 0,
    },
  });

  if (purchaseOrdersToUpdate.length === 0) {
    console.log('No purchase orders to update. All savings are up to date.');
    return;
  }

  console.log(`Found ${purchaseOrdersToUpdate.length} purchase orders to backfill with savings.`);

  for (const po of purchaseOrdersToUpdate) {
    const savings = po.subtotal * 0.09;
    await prisma.purchaseOrder.update({
      where: { id: po.id },
      data: {
        savings: Math.round(savings), // Ensure we're storing an integer
      },
    });

    console.log(`Updated PO ${po.id} with savings: ${Math.round(savings)}`);
  }

  console.log('Savings backfill complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 