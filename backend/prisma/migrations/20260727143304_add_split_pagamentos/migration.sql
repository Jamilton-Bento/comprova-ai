/*
  Warnings:

  - You are about to drop the column `tamanhoArquivoMB` on the `Comprovante` table. All the data in the column will be lost.
  - You are about to drop the column `urlComprovante` on the `Comprovante` table. All the data in the column will be lost.
  - You are about to drop the column `valor` on the `Comprovante` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Comprovante" DROP COLUMN "tamanhoArquivoMB",
DROP COLUMN "urlComprovante",
DROP COLUMN "valor",
ADD COLUMN     "valorTotal" TEXT NOT NULL DEFAULT '0';

-- CreateTable
CREATE TABLE "Pagamento" (
    "id" TEXT NOT NULL,
    "comprovanteId" TEXT NOT NULL,
    "beneficiario" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "urlArquivo" TEXT NOT NULL,
    "tamanhoArquivoMB" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "Pagamento_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Pagamento" ADD CONSTRAINT "Pagamento_comprovanteId_fkey" FOREIGN KEY ("comprovanteId") REFERENCES "Comprovante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
