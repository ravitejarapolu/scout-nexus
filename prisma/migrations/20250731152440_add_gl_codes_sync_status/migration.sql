/*
  Warnings:

  - A unique constraint covering the columns `[property_id]` on the table `actual_spend` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[property_id]` on the table `budget_data` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[gl_code]` on the table `gl_accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."organizations" ADD COLUMN     "gl_codes_sync_status" VARCHAR NOT NULL DEFAULT 'idle',
ADD COLUMN     "last_gl_codes_sync_at" TIMESTAMPTZ(6);

-- CreateIndex
CREATE UNIQUE INDEX "actual_spend_property_id_key" ON "public"."actual_spend"("property_id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_data_property_id_key" ON "public"."budget_data"("property_id");

-- CreateIndex
CREATE UNIQUE INDEX "gl_accounts_gl_code_key" ON "public"."gl_accounts"("gl_code");

-- CreateIndex
CREATE INDEX "idx_organizations_gl_codes_sync_status" ON "public"."organizations"("gl_codes_sync_status");
