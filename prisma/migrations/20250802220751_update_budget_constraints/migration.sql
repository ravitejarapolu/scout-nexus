/*
  Warnings:

  - A unique constraint covering the columns `[property_id,gl_account_id,period_type]` on the table `actual_spend` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[property_id,gl_account_id,period_type]` on the table `budget_data` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."actual_spend_property_id_key";

-- DropIndex
DROP INDEX "public"."budget_data_property_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "actual_spend_property_gl_period_unique" ON "public"."actual_spend"("property_id", "gl_account_id", "period_type");

-- CreateIndex
CREATE UNIQUE INDEX "budget_data_property_gl_period_unique" ON "public"."budget_data"("property_id", "gl_account_id", "period_type");
