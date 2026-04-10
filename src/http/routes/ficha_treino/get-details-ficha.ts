import z from "zod"
import { prisma } from "../../../lib/prisma"
import { BadRequestError } from "../_erros/badrequest-error"
import { FastifyInstance } from "fastify"
import { ZodTypeProvider } from "fastify-type-provider-zod"
import { authMiddleware } from "../../middleware/auth"

export async function getDetailsFichas(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .get(
      "/fichas/details/:matriculaId",
      {
        schema: {
          tags: ["Fichas"],
          summary: "Mostrar os detalhes das fichas do aluno",
          security: [{ bearerAuth: [] }],
          params: z.object({
            matriculaId: z.string(),
          }),
          response: {
            200: z.object({
              fichas: z.array(
                z.object({
                  id: z.string(),
                  titulo: z.string().nullable(),
                  fichaTreino: z.string(),
                  professor: z.object({
                    name: z.string(),
                    email: z.string(),
                  }),
                  createdAt: z.coerce.date()
                })
              ),
            }),
          },
        },
      },
      async (request) => {
        const { matriculaId } = request.params

        const aluno = await prisma.aluno.findUnique({
          where: { matricula: matriculaId },
        })

        if (!aluno) {
          throw new BadRequestError("Aluno não encontrado.")
        }

        const fichas = await prisma.ficha.findMany({
          where: {
            alunoId: aluno.id,
          },
          select: {
            id: true,
            titulo: true,
            fichaTreino: true,
            professor: {
              select: {
                name: true,
                email: true,
              },
            },
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        })

        return {
          fichas,
        }
      }
    )
}
