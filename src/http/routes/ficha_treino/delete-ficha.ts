  import { FastifyInstance } from "fastify";
  import { ZodTypeProvider } from "fastify-type-provider-zod";
  import { authMiddleware } from "../../middleware/auth";
  import z from "zod";
  import { prisma } from "../../../lib/prisma";
  import { BadRequestError } from "../_erros/badrequest-error";

  export async function deleteFichas(app: FastifyInstance) {
    app
      .withTypeProvider<ZodTypeProvider>()
      .register(authMiddleware)
      .delete(
  "/fichas/details/:matriculaId/:fichaId",
  {
    schema: {
      tags: ["fichas"],
      summary: "Deletar uma ficha de treino",
      security: [{ bearerAuth: [] }],
      params: z.object({
        matriculaId: z.string(),
        fichaId: z.string().uuid(),
      }),
      response: {
        204: z.null(),
      },
    },
  },
  async (request, reply) => {
    const { fichaId, matriculaId } = request.params

    const ficha = await prisma.ficha.findFirst({
      where: {
        id: fichaId,
        aluno: {
          matricula: matriculaId
        }
      }
    })

    if (!ficha) {
      throw new BadRequestError("Ficha não encontrada para este aluno")
    }

    await prisma.ficha.delete({
      where: { id: fichaId }
    })

    return reply.status(204).send()
  }
)

  }
