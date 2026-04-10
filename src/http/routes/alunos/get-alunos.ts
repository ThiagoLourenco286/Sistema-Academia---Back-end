import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../../lib/prisma";
import z from "zod";
import { authMiddleware } from "../../middleware/auth";

export async function getAlunos(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>().register(authMiddleware).get(
      "/alunos",
      {
        schema: {
          tags: ["Alunos"],
          summary: "Mostrar todos os alunos",
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              alunos: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  matricula: z.string(),
                  status: z.string(),
                })
              ),
            }),
          },
        },
      },
      async (request) => {
        const alunos = await prisma.aluno.findMany({
          select: {
            id: true,
            matricula: true,
            name: true,
            status: true,
          },
          orderBy: {
            dataDeNascimento: "desc",
          },
        });

        return {alunos}
      }
    );
}
