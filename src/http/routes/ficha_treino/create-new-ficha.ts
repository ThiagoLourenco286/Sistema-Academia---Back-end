import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { authMiddleware } from "../../middleware/auth";
import { BadRequestError } from "../_erros/badrequest-error";

export async function createNewFicha(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .post(
      "/fichas/fichas-create/:matriculaId",
      {
        schema: {
          tags: ["Fichas"],
          summary: "Criar uma nova ficha de treino para o aluno",
          security: [{ bearerAuth: [] }],
          params: z.object({
            matriculaId: z.string().min(1),
          }),
          body: z.object({
            titulo: z.string().nullable().optional(),
            fichaTreino: z.string().min(2),
          }),
          response: {
            201: z.object({
              fichaId: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        const { matriculaId } = request.params;
        const { titulo, fichaTreino } = request.body;

        const userId = await request.getCurrentUserId();

        const aluno = await prisma.aluno.findUnique({
          where: {
            matricula: matriculaId,
          }
        });

        if (!aluno) {
          throw new BadRequestError("Aluno não encontrado");
        }

        const ficha = await prisma.ficha.create({
          data: {
            titulo,
            fichaTreino,
            alunoId: aluno.id,       
            professorId: userId,            
          },
        });

        return reply.status(201).send({
          fichaId: ficha.id,
        });
      }
    );
}
