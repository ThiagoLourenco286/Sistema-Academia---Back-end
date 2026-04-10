import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../../lib/prisma";
import z from "zod";
import { authMiddleware } from "../../middleware/auth";

export async function getFichas(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>().register(authMiddleware).get(
      "/fichas",
      {
        schema: {
          tags: ["Fichas"],
          summary: "Mostrar todas as fichas",
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              fichas: z.array(
                z.object({
                  id: z.string(),
                  professor: z.object({
                    name: z.string(),
                    email: z.string(),
                  }),
                  aluno: z.object({
                     name: z.string(),
                    matricula: z.string(),
                  })
                })
              ),
            }),
          },
        },
      },
      async (request) => {
        const fichas = await prisma.ficha.findMany({
          select: {
            id: true,
            professor: {
                select: {
                    name: true,
                    email: true,
                }
            },
            aluno: {
                select: {
                    id: true,
                    name: true,
                    matricula: true,
                }
            }
          },
          
          orderBy: {
            aluno: {name: 'desc'}
          },
        });

        return {fichas}
      }
    );
}
