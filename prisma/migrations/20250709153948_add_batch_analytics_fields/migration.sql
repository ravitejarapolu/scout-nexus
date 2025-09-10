/*
  Warnings:

  - Added the required column `poCount` to the `Batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalSavings` to the `Batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalValue` to the `Batch` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "poCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalSavings" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalValue" INTEGER NOT NULL DEFAULT 0;
