-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'INSTRUTOR');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ATIVO', 'DESATIVADO');

-- CreateTable
CREATE TABLE "Users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'INSTRUTOR',
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alunos" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "CPF" TEXT NOT NULL,
    "data_de_nascimento" TIMESTAMP(3) NOT NULL,
    "plano" TEXT NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ATIVO',

    CONSTRAINT "Alunos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ficha" (
    "id" TEXT NOT NULL,
    "titulo" TEXT,
    "ficha_treino" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aluno_id" TEXT NOT NULL,
    "professor_id" TEXT NOT NULL,

    CONSTRAINT "Ficha_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Alunos_CPF_key" ON "Alunos"("CPF");

-- AddForeignKey
ALTER TABLE "Ficha" ADD CONSTRAINT "Ficha_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Alunos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ficha" ADD CONSTRAINT "Ficha_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
