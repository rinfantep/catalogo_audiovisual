/*
  Warnings:

  - A unique constraint covering the columns `[clave]` on the table `Title` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Title" ADD COLUMN     "clave" TEXT,
ADD COLUMN     "temas" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateIndex
CREATE UNIQUE INDEX "Title_clave_key" ON "Title"("clave");
