-- AlterTable
ALTER TABLE "User" ADD COLUMN     "termosAceitos" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "termosAceitosEm" TIMESTAMP(3),
ADD COLUMN     "termosIp" TEXT,
ADD COLUMN     "termosVersao" TEXT;
