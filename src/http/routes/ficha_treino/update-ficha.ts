// src/http/routes/update-ficha.ts
import { FastifyInstance } from "fastify"
import { ZodTypeProvider } from "fastify-type-provider-zod"
import { authMiddleware } from "../../middleware/auth"
import z from "zod"
import { prisma } from "../../../lib/prisma"
import { BadRequestError } from "../_erros/badrequest-error"

export async function updateFicha(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .put(
      "/fichas/details/:matriculaId/:fichaId",
      {
        schema: {
          tags: ["Fichas"],
          summary: "Atualizar ficha de treino",
          security: [{ bearerAuth: [] }],
          params: z.object({
            matriculaId: z.string(),
            fichaId: z.string().uuid(),
          }),
          body: z.object({
            titulo: z.string().nullable(),
            fichaTreino: z.string(),
          }),
          response: {
            204: z.null(),
          },
        },
      },
      async (request, reply) => {
        const { matriculaId, fichaId } = request.params
        const { titulo, fichaTreino } = request.body

        const aluno = await prisma.aluno.findUnique({
          where: { matricula: matriculaId },
        })

        if (!aluno) {
          throw new BadRequestError("Aluno não encontrado")
        }

        const ficha = await prisma.ficha.findFirst({
          where: {
            id: fichaId,
            alunoId: aluno.id,
          },
        })

        if (!ficha) {
          throw new BadRequestError("Ficha não encontrada para este aluno")
        }

        await prisma.ficha.update({
          where: { id: fichaId },
          data: {
            titulo,
            fichaTreino,
          },
        })

        return reply.status(204).send()
      }
    )
}
