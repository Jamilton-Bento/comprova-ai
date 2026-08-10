/*
  Warnings:

  - Added the required column `cpfCliente` to the `Comprovante` table without a default value. This is not possible if the table is not empty.
  - Added the required column `valor` to the `Comprovante` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Comprovante" ADD COLUMN     "cpfCliente" TEXT NOT NULL,
ADD COLUMN     "valor" TEXT NOT NULL;
