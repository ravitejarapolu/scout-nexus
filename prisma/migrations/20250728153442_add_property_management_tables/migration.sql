-- CreateEnum
CREATE TYPE "PeriodType" AS ENUM ('monthly', 'ytd');

-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('started', 'success', 'error', 'warning');

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api_credentials" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "credential_name" TEXT NOT NULL DEFAULT 'default',
    "apikey_ent" TEXT NOT NULL,
    "apikey_acc" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "user_pass" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "pmcid" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_used_at" TIMESTAMPTZ(6),
    "expires_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "api_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "properties" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "rp_id" TEXT,
    "site_id" TEXT,
    "location_id" TEXT NOT NULL,
    "property_name" TEXT NOT NULL,
    "adr1" TEXT,
    "adr2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "county" TEXT,
    "country" TEXT DEFAULT 'US',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_sync_at" TIMESTAMPTZ(6),

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buildings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "building_id" TEXT NOT NULL,
    "building_number" TEXT,
    "building_name" TEXT,
    "adr1" TEXT,
    "adr2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "county" TEXT,
    "country" TEXT DEFAULT 'US',
    "total_units" INTEGER NOT NULL DEFAULT 0,
    "total_gross_sqft" DECIMAL(65,30),
    "total_rentable_sqft" DECIMAL(65,30),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buildings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "floorplans" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "building_id" TEXT,
    "floorplan_id" TEXT NOT NULL,
    "floorplan_name" TEXT,
    "typical_gross_sqft" DECIMAL(65,30),
    "typical_rentable_sqft" DECIMAL(65,30),
    "unit_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "floorplans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "site_id" TEXT,
    "unit_id" TEXT NOT NULL,
    "unit_number" TEXT NOT NULL,
    "unit_description" TEXT,
    "building_id" TEXT,
    "building_number" TEXT,
    "building_name" TEXT,
    "floorplan_id" TEXT,
    "floorplan_name" TEXT,
    "adr1" TEXT,
    "adr2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "county" TEXT,
    "country" TEXT DEFAULT 'US',
    "gross_sqft" DECIMAL(65,30),
    "rentable_sqft" DECIMAL(65,30),
    "mobility" BOOLEAN NOT NULL DEFAULT false,
    "hearing" BOOLEAN NOT NULL DEFAULT false,
    "vision" BOOLEAN NOT NULL DEFAULT false,
    "vacant" BOOLEAN NOT NULL DEFAULT false,
    "available" BOOLEAN NOT NULL DEFAULT false,
    "available_date" TIMESTAMPTZ(6),
    "unit_deleted" BOOLEAN NOT NULL DEFAULT false,
    "death_on_premise" BOOLEAN NOT NULL DEFAULT false,
    "date_of_death" TIMESTAMPTZ(6),
    "death_notes" TEXT,
    "parcel_id" TEXT,
    "unit_designation_id" TEXT,
    "unit_designation_name" TEXT,
    "unit_designation_group_name" TEXT,
    "notes" TEXT,
    "pic_unit_number" TEXT,
    "building_entrance_number" TEXT,
    "market_rent" DECIMAL(65,30),
    "reason_not_available" TEXT,
    "unit_made_ready_date" TIMESTAMPTZ(6),
    "unit_expected_movein_date" TIMESTAMPTZ(6),
    "on_notice_for_date" TIMESTAMPTZ(6),
    "maximum_occs" INTEGER,
    "unit_reserved" BOOLEAN NOT NULL DEFAULT false,
    "property_number" TEXT,
    "fp_report_unit_occupancy" BOOLEAN NOT NULL DEFAULT true,
    "unit_hold_status" BOOLEAN NOT NULL DEFAULT false,
    "unit_hold_until" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sync_date" DATE NOT NULL,
    "raw_data" JSONB,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gl_accounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "gl_code" TEXT NOT NULL,
    "gl_name" TEXT,
    "gl_title" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gl_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_data" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "gl_account_id" UUID NOT NULL,
    "period_type" "PeriodType" NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "budget_amount" DECIMAL(65,30),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sync_date" DATE NOT NULL,

    CONSTRAINT "budget_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "actual_spend" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "gl_account_id" UUID NOT NULL,
    "period_type" "PeriodType" NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "actual_amount" DECIMAL(65,30),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sync_date" DATE NOT NULL,

    CONSTRAINT "actual_spend_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "property_id" UUID,
    "sync_type" TEXT NOT NULL,
    "status" "SyncStatus" NOT NULL,
    "message" TEXT,
    "error_details" JSONB,
    "records_processed" INTEGER NOT NULL DEFAULT 0,
    "duration_ms" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "organizations_name_idx" ON "organizations"("name");

-- CreateIndex
CREATE INDEX "idx_organizations_is_active" ON "organizations"("is_active");

-- CreateIndex
CREATE INDEX "idx_api_credentials_organization_id" ON "api_credentials"("organization_id");

-- CreateIndex
CREATE INDEX "idx_api_credentials_is_active" ON "api_credentials"("is_active");

-- CreateIndex
CREATE INDEX "idx_api_credentials_credential_name" ON "api_credentials"("credential_name");

-- CreateIndex
CREATE INDEX "idx_properties_organization_id" ON "properties"("organization_id");

-- CreateIndex
CREATE INDEX "idx_properties_location_id" ON "properties"("location_id");

-- CreateIndex
CREATE INDEX "idx_properties_site_id" ON "properties"("site_id");

-- CreateIndex
CREATE INDEX "idx_properties_is_active" ON "properties"("is_active");

-- CreateIndex
CREATE INDEX "idx_properties_property_name" ON "properties"("property_name");

-- CreateIndex
CREATE INDEX "idx_buildings_property_id" ON "buildings"("property_id");

-- CreateIndex
CREATE INDEX "idx_buildings_building_id" ON "buildings"("building_id");

-- CreateIndex
CREATE INDEX "idx_buildings_building_number" ON "buildings"("building_number");

-- CreateIndex
CREATE INDEX "idx_floorplans_property_id" ON "floorplans"("property_id");

-- CreateIndex
CREATE INDEX "idx_floorplans_floorplan_id" ON "floorplans"("floorplan_id");

-- CreateIndex
CREATE INDEX "idx_floorplans_building_id" ON "floorplans"("building_id");

-- CreateIndex
CREATE INDEX "idx_units_property_id" ON "units"("property_id");

-- CreateIndex
CREATE INDEX "idx_units_unit_id" ON "units"("unit_id");

-- CreateIndex
CREATE INDEX "idx_units_unit_number" ON "units"("unit_number");

-- CreateIndex
CREATE INDEX "idx_units_building_id" ON "units"("building_id");

-- CreateIndex
CREATE INDEX "idx_units_floorplan_id" ON "units"("floorplan_id");

-- CreateIndex
CREATE INDEX "idx_units_sync_date" ON "units"("sync_date");

-- CreateIndex
CREATE INDEX "idx_units_available" ON "units"("available");

-- CreateIndex
CREATE INDEX "idx_units_vacant" ON "units"("vacant");

-- CreateIndex
CREATE INDEX "idx_units_unit_designation_id" ON "units"("unit_designation_id");

-- CreateIndex
CREATE INDEX "idx_units_market_rent" ON "units"("market_rent");

-- CreateIndex
CREATE INDEX "idx_units_maximum_occs" ON "units"("maximum_occs");

-- CreateIndex
CREATE INDEX "idx_units_unique_business_key" ON "units"("property_id", "unit_number", "unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "units_property_id_unit_number_unit_id_key" ON "units"("property_id", "unit_number", "unit_id");

-- CreateIndex
CREATE INDEX "idx_gl_accounts_organization_id" ON "gl_accounts"("organization_id");

-- CreateIndex
CREATE INDEX "idx_gl_accounts_gl_code" ON "gl_accounts"("gl_code");

-- CreateIndex
CREATE UNIQUE INDEX "idx_gl_accounts_org_code" ON "gl_accounts"("organization_id", "gl_code");

-- CreateIndex
CREATE INDEX "idx_budget_data_property_id" ON "budget_data"("property_id");

-- CreateIndex
CREATE INDEX "idx_budget_data_gl_account_id" ON "budget_data"("gl_account_id");

-- CreateIndex
CREATE INDEX "idx_budget_data_period_type" ON "budget_data"("period_type");

-- CreateIndex
CREATE INDEX "idx_budget_data_period_start" ON "budget_data"("period_start");

-- CreateIndex
CREATE INDEX "idx_budget_data_sync_date" ON "budget_data"("sync_date");

-- CreateIndex
CREATE INDEX "idx_actual_spend_property_id" ON "actual_spend"("property_id");

-- CreateIndex
CREATE INDEX "idx_actual_spend_gl_account_id" ON "actual_spend"("gl_account_id");

-- CreateIndex
CREATE INDEX "idx_actual_spend_period_type" ON "actual_spend"("period_type");

-- CreateIndex
CREATE INDEX "idx_actual_spend_period_start" ON "actual_spend"("period_start");

-- CreateIndex
CREATE INDEX "idx_actual_spend_sync_date" ON "actual_spend"("sync_date");

-- CreateIndex
CREATE INDEX "idx_sync_logs_organization_id" ON "sync_logs"("organization_id");

-- CreateIndex
CREATE INDEX "idx_sync_logs_property_id" ON "sync_logs"("property_id");

-- CreateIndex
CREATE INDEX "idx_sync_logs_sync_type" ON "sync_logs"("sync_type");

-- CreateIndex
CREATE INDEX "idx_sync_logs_status" ON "sync_logs"("status");

-- CreateIndex
CREATE INDEX "idx_sync_logs_created_at" ON "sync_logs"("created_at");

-- AddForeignKey
ALTER TABLE "api_credentials" ADD CONSTRAINT "api_credentials_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buildings" ADD CONSTRAINT "buildings_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "floorplans" ADD CONSTRAINT "floorplans_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "units" ADD CONSTRAINT "units_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gl_accounts" ADD CONSTRAINT "gl_accounts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_data" ADD CONSTRAINT "budget_data_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_data" ADD CONSTRAINT "budget_data_gl_account_id_fkey" FOREIGN KEY ("gl_account_id") REFERENCES "gl_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "actual_spend" ADD CONSTRAINT "actual_spend_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "actual_spend" ADD CONSTRAINT "actual_spend_gl_account_id_fkey" FOREIGN KEY ("gl_account_id") REFERENCES "gl_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sync_logs" ADD CONSTRAINT "sync_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sync_logs" ADD CONSTRAINT "sync_logs_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;
