import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authMiddleware } from "../../middleware/auth";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { BadRequestError } from "../_erros/badrequest-error";
import { statuSchema } from "../../../utils/status";
import { planoTipoSchema } from "../../../utils/plano";
import { generateUniqueMatricula } from "../../../utils/matricula";

export async function createAluno(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .post(
      "/alunos/create-aluno",
      {
        schema: {
          tags: ["Alunos"],
          summary: "Criar um novo aluno",
          security: [{ bearerAuth: [] }],
          body: z.object({
            name: z.string(),
            cadastroDePessoasFisicas: z.string(),
            dataDeNascimento: z.coerce.date(),
            plano: planoTipoSchema,
            status: statuSchema,
          }),
          response: {
            201: z.object({
              alunoId: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        const {
          name,
          cadastroDePessoasFisicas,
          dataDeNascimento,
          plano,
          status,
        } = request.body;

        const alunoWithCPF = await prisma.aluno.findUnique({
          where: {
            cadastroDePessoasFisicas,
          },
        });

        if (alunoWithCPF) {
          throw new BadRequestError("Ja existe um cadastro para esse CPF.");
        }

        const matricula = await generateUniqueMatricula();

        const aluno = await prisma.aluno.create({
          data: {
            name,
            cadastroDePessoasFisicas,
            matricula, 
            dataDeNascimento,
            status,
            plano: {
              connect: {
                tipo: plano,
              },
            },
          },
        });

        return reply.status(201).send({
          alunoId: aluno.id,
        });
      }
    );
}
