import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authMiddleware } from "../../middleware/auth";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { BadRequestError } from "../_erros/badrequest-error";

export async function deleteAluno(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .delete(
      "/alunos/:alunoId",
      {
        schema: {
          tags: ["Alunos"],
          summary: "Deletar um aluno",
          security: [{ bearerAuth: [] }],
          params: z.object({
            alunoId: z.string().uuid(),
          }),
          response: {
            204: z.null(),
          },
        },
      },
      async (request, reply) => {
        const { alunoId } = await request.params;

        const aluno = await prisma.aluno.findUnique({
          where: {
            id: alunoId,
          },
        });

        if (!aluno) {
          throw new BadRequestError("Aluno não encontrado");
        }

        await prisma.ficha.deleteMany({
          where: {
            alunoId,
          },
        });

        await prisma.aluno.delete({
          where: {
            id: alunoId,
          },
        });

        return reply.status(204).send();
      }
    );
}
