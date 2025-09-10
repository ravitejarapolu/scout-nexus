-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "budget_sync_status" VARCHAR NOT NULL DEFAULT 'idle',
ADD COLUMN     "last_budget_sync_at" TIMESTAMPTZ(6);

-- CreateIndex
CREATE INDEX "idx_properties_budget_sync_status" ON "properties"("budget_sync_status");
