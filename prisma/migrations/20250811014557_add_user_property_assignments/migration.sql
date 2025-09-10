-- CreateTable
CREATE TABLE "user_properties" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" VARCHAR NOT NULL,
    "property_id" UUID NOT NULL,
    "assigned_by" VARCHAR NOT NULL,
    "assigned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_properties_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_user_properties_user_id" ON "user_properties"("user_id");

-- CreateIndex
CREATE INDEX "idx_user_properties_property_id" ON "user_properties"("property_id");

-- CreateIndex
CREATE INDEX "idx_user_properties_is_active" ON "user_properties"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "user_properties_user_id_property_id_key" ON "user_properties"("user_id", "property_id");

-- AddForeignKey
ALTER TABLE "user_properties" ADD CONSTRAINT "user_properties_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;
