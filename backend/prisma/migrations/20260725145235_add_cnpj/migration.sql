/*
  Warnings:

  - A unique constraint covering the columns `[cnpj]` on the table `Filial` will be added. If there are existing duplicate values, this will fail.
  - Made the column `cnpj` on table `Filial` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Filial" ALTER COLUMN "cnpj" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Filial_cnpj_key" ON "Filial"("cnpj");
