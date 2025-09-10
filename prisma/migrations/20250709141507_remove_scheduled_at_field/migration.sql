/*
  Warnings:

  - You are about to drop the column `scheduledAt` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `scheduledAt` on the `PurchaseOrder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Batch" DROP COLUMN "scheduledAt";

-- AlterTable
ALTER TABLE "PurchaseOrder" DROP COLUMN "scheduledAt";
