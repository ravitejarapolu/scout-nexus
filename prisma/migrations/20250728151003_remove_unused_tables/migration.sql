/*
  Warnings:

  - You are about to drop the `glcodes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notifications` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `properties` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_user_id_fkey";

-- DropTable
DROP TABLE "glcodes";

-- DropTable
DROP TABLE "notifications";

-- DropTable
DROP TABLE "properties";

-- DropTable
DROP TABLE "users";
