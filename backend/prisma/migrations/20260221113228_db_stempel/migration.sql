/*
  Warnings:

  - You are about to drop the `web` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('pending_payment', 'paid', 'in_production', 'shipped', 'delivered', 'cancelled', 'refunded');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'success', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('p24_transfer', 'blik', 'card');

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('imienne', 'firmowe', 'ksiegowe', 'kancelaryjne', 'biurowe', 'datowniki', 'budowlane', 'magazynowe', 'lekarskie', 'okolicznosciowe', 'ex_libris', 'szkolne', 'motoryzacyjne', 'korespondencyjne', 'urzedowe', 'dla_dzieci');

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('superadmin', 'manager');

-- CreateEnum
CREATE TYPE "ShipmentStatus" AS ENUM ('created', 'confirmed', 'dispatched', 'delivered', 'returned');

-- DropTable
DROP TABLE "web";

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "printer_model" VARCHAR(128) NOT NULL,
    "template_json" JSONB NOT NULL,
    "preview_url" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "width_mm" INTEGER,
    "height_mm" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "track_token" VARCHAR(64) NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'pending_payment',
    "guest_email" VARCHAR(255) NOT NULL,
    "guest_name" VARCHAR(255) NOT NULL,
    "guest_phone" VARCHAR(32),
    "subtotal_pln" DECIMAL(10,2) NOT NULL,
    "shipping_pln" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total_pln" DECIMAL(10,2) NOT NULL,
    "inpost_point_id" VARCHAR(64),
    "inpost_point_name" VARCHAR(255),
    "inpost_shipment_id" VARCHAR(128),
    "p24_session_id" VARCHAR(128),
    "address_line1" VARCHAR(255),
    "address_line2" VARCHAR(255),
    "address_city" VARCHAR(100),
    "address_zip" VARCHAR(16),
    "customer_note" TEXT,
    "paid_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "customization" JSONB NOT NULL,
    "render_url" VARCHAR(500),
    "product_name_snapshot" VARCHAR(255) NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "p24_transaction_id" VARCHAR(128),
    "p24_session_id" VARCHAR(128),
    "p24_order_id" VARCHAR(128),
    "method" "PaymentMethod" NOT NULL DEFAULT 'p24_transfer',
    "amount_pln" DECIMAL(10,2) NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "ipn_payload" JSONB,
    "refunded_at" TIMESTAMP(3),
    "refund_amount" DECIMAL(10,2),
    "refund_p24_id" VARCHAR(128),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shipments" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "inpost_shipment_id" VARCHAR(128) NOT NULL,
    "tracking_number" VARCHAR(64),
    "status" "ShipmentStatus" NOT NULL DEFAULT 'created',
    "label_url" VARCHAR(500),
    "shipx_payload" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "delivered_at" TIMESTAMP(3),

    CONSTRAINT "shipments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'manager',
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploaded_files" (
    "id" UUID NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "mime_type" VARCHAR(64) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "order_item_id" UUID,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploaded_files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_category_idx" ON "products"("category");

-- CreateIndex
CREATE INDEX "products_printer_model_idx" ON "products"("printer_model");

-- CreateIndex
CREATE UNIQUE INDEX "orders_track_token_key" ON "orders"("track_token");

-- CreateIndex
CREATE INDEX "orders_track_token_idx" ON "orders"("track_token");

-- CreateIndex
CREATE INDEX "orders_guest_email_idx" ON "orders"("guest_email");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "payments_order_id_key" ON "payments"("order_id");

-- CreateIndex
CREATE INDEX "payments_p24_session_id_idx" ON "payments"("p24_session_id");

-- CreateIndex
CREATE UNIQUE INDEX "shipments_order_id_key" ON "shipments"("order_id");

-- CreateIndex
CREATE INDEX "shipments_inpost_shipment_id_idx" ON "shipments"("inpost_shipment_id");

-- CreateIndex
CREATE INDEX "shipments_tracking_number_idx" ON "shipments"("tracking_number");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "uploaded_files_expires_at_idx" ON "uploaded_files"("expires_at");

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
