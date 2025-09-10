-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "scheduledAt" TIMESTAMPTZ(6),
ADD COLUMN     "sentAt" TIMESTAMPTZ(6),
ADD COLUMN     "viewedAt" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "PurchaseOrder" ADD COLUMN     "scheduledAt" TIMESTAMPTZ(6),
ADD COLUMN     "sentAt" TIMESTAMPTZ(6),
ADD COLUMN     "viewedAt" TIMESTAMPTZ(6);
