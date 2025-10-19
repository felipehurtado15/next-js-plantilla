/*
  Warnings:

  - You are about to drop the column `delete` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "users" DROP COLUMN "delete",
ADD COLUMN     "deleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "users_deleted_idx" ON "users"("deleted");
