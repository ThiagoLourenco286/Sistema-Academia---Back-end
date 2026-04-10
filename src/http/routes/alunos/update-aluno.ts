import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authMiddleware } from "../../middleware/auth";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { BadRequestError } from "../_erros/badrequest-error";
import { statuSchema } from "../../../utils/status";
import { planoTipoSchema } from "../../../utils/plano";

export async function updateAluno(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .put(
      "/alunos/:alunoId",
      {
        schema: {
          tags: ["Alunos"],
          summary: "Fazer uma atualização no aluno",
          security: [{ bearerAuth: [] }],
          body: z.object({
            name: z.string(),
            cadastroDePessoasFisicas: z.string(),
            dataDeNascimento: z.coerce.date(),
            plano: planoTipoSchema,
            status: statuSchema,
          }),
          params: z.object({
            alunoId: z.string().uuid(),
          }),
          response: {
            204: z.null()
          }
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

        const {name, cadastroDePessoasFisicas, dataDeNascimento, plano, status} = await request.body;
        
        await prisma.aluno.update({
          where: {
            id: alunoId
          },
          data:{
            name, 
            cadastroDePessoasFisicas,
            dataDeNascimento,
            status,
            plano: {
              connect: {
                tipo: plano
              }
            }
          }
        })

        return reply.status(204).send()
      }
    );
}
