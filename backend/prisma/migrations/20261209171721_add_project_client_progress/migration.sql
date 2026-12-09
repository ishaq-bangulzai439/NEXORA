/*
  Warnings:

  - You are about to drop the column `nameConsent` on the `VisitorEvent` table. All the data in the column will be lost.
  - You are about to drop the column `visitorName` on the `VisitorEvent` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "client" TEXT,
ADD COLUMN     "progress" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "VisitorEvent" DROP COLUMN "nameConsent",
DROP COLUMN "visitorName";
