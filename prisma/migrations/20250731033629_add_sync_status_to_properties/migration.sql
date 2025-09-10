-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "sync_status" VARCHAR NOT NULL DEFAULT 'idle';

-- CreateIndex
CREATE INDEX "idx_properties_sync_status" ON "properties"("sync_status");
