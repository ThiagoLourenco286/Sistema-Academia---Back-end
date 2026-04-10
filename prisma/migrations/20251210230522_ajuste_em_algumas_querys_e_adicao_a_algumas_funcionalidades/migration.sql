/*
  Warnings:

  - The values [DESATIVADO] on the enum `Status` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `plano` on the `Alunos` table. All the data in the column will be lost.
  - You are about to drop the `Ficha` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[matricula]` on the table `Alunos` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PlanoTipo" AS ENUM ('MENSAL', 'TRIMESTRAL', 'ANUAL', 'PERSONALIZADO');

-- AlterEnum
BEGIN;
CREATE TYPE "Status_new" AS ENUM ('ATIVO', 'VENCIDO', 'CANCELADO');
ALTER TABLE "public"."Alunos" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Alunos" ALTER COLUMN "status" TYPE "Status_new" USING ("status"::text::"Status_new");
ALTER TYPE "Status" RENAME TO "Status_old";
ALTER TYPE "Status_new" RENAME TO "Status";
DROP TYPE "public"."Status_old";
ALTER TABLE "Alunos" ALTER COLUMN "status" SET DEFAULT 'ATIVO';
COMMIT;

-- DropForeignKey
ALTER TABLE "Ficha" DROP CONSTRAINT "Ficha_aluno_id_fkey";

-- DropForeignKey
ALTER TABLE "Ficha" DROP CONSTRAINT "Ficha_professor_id_fkey";

-- AlterTable
ALTER TABLE "Alunos" DROP COLUMN "plano",
ADD COLUMN     "matricula" TEXT NOT NULL DEFAULT 'TMP',
ADD COLUMN     "plano_id" TEXT;

-- DropTable
DROP TABLE "Ficha";

-- CreateTable
CREATE TABLE "Planos" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "PlanoTipo" NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "duracao_dias" INTEGER NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Planos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fichas" (
    "id" TEXT NOT NULL,
    "titulo" TEXT,
    "ficha_treino" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aluno_id" TEXT NOT NULL,
    "professor_id" TEXT NOT NULL,

    CONSTRAINT "Fichas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Alunos_matricula_key" ON "Alunos"("matricula");

-- AddForeignKey
ALTER TABLE "Alunos" ADD CONSTRAINT "Alunos_plano_id_fkey" FOREIGN KEY ("plano_id") REFERENCES "Planos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fichas" ADD CONSTRAINT "Fichas_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fichas" ADD CONSTRAINT "Fichas_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
