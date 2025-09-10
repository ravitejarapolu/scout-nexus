/*
  Warnings:

  - Made the column `site_id` on table `properties` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "properties" ALTER COLUMN "site_id" SET NOT NULL;
