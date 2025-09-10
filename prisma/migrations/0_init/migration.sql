-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" VARCHAR NOT NULL DEFAULT ('cm'::text || substr(replace((uuid_generate_v4())::text, '-'::text, ''::text), 1, 24)),
    "date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalAmount" INTEGER NOT NULL DEFAULT 0,
    "vendor" VARCHAR NOT NULL DEFAULT 'Ferguson',
    "items" INTEGER NOT NULL DEFAULT 0,
    "propertyId" VARCHAR NOT NULL DEFAULT '16',
    "propertyName" VARCHAR NOT NULL DEFAULT 'A',
    "createdBy" VARCHAR NOT NULL,
    "lastUpdated" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedBy" VARCHAR,
    "notes" TEXT,
    "company" VARCHAR NOT NULL DEFAULT 'CLK MULTIFAMILY MANAGEMENT',
    "wtn" VARCHAR,
    "orderNumber" VARCHAR NOT NULL,
    "orderDate" TIMESTAMPTZ(6) NOT NULL,
    "reportDate" TIMESTAMPTZ(6),
    "status" VARCHAR NOT NULL DEFAULT 'Draft',
    "orderedBy" VARCHAR NOT NULL,
    "supplier" VARCHAR NOT NULL,
    "ledgerType" VARCHAR,
    "subtotal" INTEGER NOT NULL,
    "shipping" INTEGER NOT NULL,
    "tax" INTEGER NOT NULL,
    "grandTotal" INTEGER NOT NULL,
    "buyerNotes" TEXT,
    "mirn" VARCHAR,
    "orderRouting" JSONB NOT NULL,
    "orderHistory" JSONB NOT NULL,
    "invoiceDetails" JSONB NOT NULL,
    "shippingInfo" JSONB NOT NULL,
    "propertyInfo" JSONB NOT NULL,
    "supplierInfo" JSONB NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "batchId" VARCHAR,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LineItem" (
    "id" VARCHAR NOT NULL DEFAULT ('cm'::text || substr(replace((uuid_generate_v4())::text, '-'::text, ''::text), 1, 24)),
    "purchaseOrderId" VARCHAR NOT NULL,
    "sku" VARCHAR NOT NULL DEFAULT '',
    "price" INTEGER NOT NULL DEFAULT 0,
    "description" VARCHAR NOT NULL DEFAULT '',
    "uom" VARCHAR NOT NULL DEFAULT 'EA',
    "glcode" VARCHAR NOT NULL,
    "glDescription" VARCHAR NOT NULL,
    "unitNumber" VARCHAR NOT NULL DEFAULT '1',
    "non_taxable" BOOLEAN NOT NULL DEFAULT true,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" VARCHAR NOT NULL DEFAULT ('cm'::text || substr(replace((uuid_generate_v4())::text, '-'::text, ''::text), 1, 24)),
    "sku" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "price" INTEGER NOT NULL,
    "category" VARCHAR,
    "shippingInfo" TEXT,
    "orderFrequency" VARCHAR,
    "uom" VARCHAR NOT NULL DEFAULT 'EA',
    "vendor" VARCHAR DEFAULT 'Ferguson',
    "stockStatus" VARCHAR,
    "stockLevel" INTEGER,
    "rating" DECIMAL(3,2),
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "image" VARCHAR,
    "description" TEXT,
    "brand" VARCHAR,
    "url" VARCHAR,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "glcodes" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "description" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "glcodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT,
    "type" VARCHAR(50) DEFAULT 'info',
    "is_read" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "properties" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "units" VARCHAR(10),
    "location" VARCHAR(255),
    "city" VARCHAR(100),
    "state" CHAR(2),
    "address" TEXT,
    "zipcode" VARCHAR(10),
    "is_office" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(255),
    "avatar_url" TEXT,
    "role" VARCHAR(50) DEFAULT 'user',
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Batch" (
    "id" VARCHAR NOT NULL DEFAULT ('cm'::text || substr(replace((uuid_generate_v4())::text, '-'::text, ''::text), 1, 24)),
    "status" VARCHAR NOT NULL DEFAULT 'Scheduled',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Batch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseOrder_orderNumber_key" ON "PurchaseOrder"("orderNumber");

-- CreateIndex
CREATE INDEX "PurchaseOrder_createdBy_idx" ON "PurchaseOrder"("createdBy");

-- CreateIndex
CREATE INDEX "PurchaseOrder_is_deleted_idx" ON "PurchaseOrder"("is_deleted");

-- CreateIndex
CREATE INDEX "PurchaseOrder_orderDate_idx" ON "PurchaseOrder"("orderDate");

-- CreateIndex
CREATE INDEX "PurchaseOrder_orderNumber_idx" ON "PurchaseOrder"("orderNumber");

-- CreateIndex
CREATE INDEX "PurchaseOrder_status_idx" ON "PurchaseOrder"("status");

-- CreateIndex
CREATE INDEX "PurchaseOrder_batchId_idx" ON "PurchaseOrder"("batchId");

-- CreateIndex
CREATE INDEX "LineItem_is_deleted_idx" ON "LineItem"("is_deleted");

-- CreateIndex
CREATE INDEX "LineItem_purchaseOrderId_idx" ON "LineItem"("purchaseOrderId");

-- CreateIndex
CREATE INDEX "LineItem_sku_idx" ON "LineItem"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "product_category_idx" ON "Product"("category");

-- CreateIndex
CREATE INDEX "product_vendor_idx" ON "Product"("vendor");

-- CreateIndex
CREATE INDEX "product_price_idx" ON "Product"("price");

-- CreateIndex
CREATE INDEX "product_sku_idx" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "product_deleted_idx" ON "Product"("is_deleted");

-- CreateIndex
CREATE UNIQUE INDEX "glcodes_code_key" ON "glcodes"("code");

-- CreateIndex
CREATE INDEX "idx_glcodes_code" ON "glcodes"("code");

-- CreateIndex
CREATE INDEX "idx_glcodes_description" ON "glcodes"("description");

-- CreateIndex
CREATE INDEX "idx_notifications_is_read" ON "notifications"("is_read");

-- CreateIndex
CREATE INDEX "idx_notifications_user_id" ON "notifications"("user_id");

-- CreateIndex
CREATE INDEX "idx_properties_city" ON "properties"("city");

-- CreateIndex
CREATE INDEX "idx_properties_city_state" ON "properties"("city", "state");

-- CreateIndex
CREATE INDEX "idx_properties_is_office" ON "properties"("is_office");

-- CreateIndex
CREATE INDEX "idx_properties_name" ON "properties"("name");

-- CreateIndex
CREATE INDEX "idx_properties_state" ON "properties"("state");

-- CreateIndex
CREATE INDEX "idx_properties_zipcode" ON "properties"("zipcode");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "Batch_status_idx" ON "Batch"("status");

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LineItem" ADD CONSTRAINT "LineItem_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

