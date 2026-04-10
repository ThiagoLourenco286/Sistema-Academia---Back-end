/*
  Warnings:

  - A unique constraint covering the columns `[tipo]` on the table `Planos` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Planos_tipo_key" ON "Planos"("tipo");
