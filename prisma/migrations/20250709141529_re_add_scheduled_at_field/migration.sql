-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "scheduledAt" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "PurchaseOrder" ADD COLUMN     "scheduledAt" TIMESTAMPTZ(6);
