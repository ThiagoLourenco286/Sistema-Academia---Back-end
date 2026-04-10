-- DropForeignKey
ALTER TABLE "Ficha" DROP CONSTRAINT "Ficha_aluno_id_fkey";

-- AddForeignKey
ALTER TABLE "Ficha" ADD CONSTRAINT "Ficha_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
