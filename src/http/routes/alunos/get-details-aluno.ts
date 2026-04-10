import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { BadRequestError } from "../_erros/badrequest-error";
import { authMiddleware } from "../../middleware/auth";
import { Status } from "../../../generated/prisma/client";


export async function getDatailsAlunos(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(authMiddleware)
    .get(
      "/alunos/:alunoId",
      {
        schema: {
          tags: ["Alunos"],
          summary: "Mostrar os detalhes de um aluno",
          security: [{ bearerAuth: [] }],
          params: z.object({
            alunoId: z.string(),
          }),
          response: {
            200: z.object({
              aluno: z.object({
                id: z.string().uuid(),
                name: z.string(),
                matricula: z.string(),
                cadastroDePessoasFisicas: z.string(),
                dataDeNascimento: z.coerce.date(),

                plano: z
                  .object({
                    id: z.string(),
                    nome: z.string().nullable(), // ✅ FIX
                    tipo: z.enum([
                      "MENSAL",
                      "TRIMESTRAL",
                      "ANUAL",
                      "PERSONALIZADO",
                    ]),
                    valor: z.any(), // Decimal
                    duracaoDias: z.number(),
                    ativo: z.boolean(),
                  })
                  .nullable(),

                status: z.nativeEnum(Status), // ✅ melhor que string
                fichas: z.array(
                  z.object({
                    id: z.string(),
                    titulo: z.string().nullable(),
                    fichaTreino: z.string().optional(),
                    professor: z.object({
                      name: z.string(),
                      email: z.string(),
                    }),
                    createdAt: z.coerce.date(),
                  })
                ),
              }),
            }),
          },
        },
      },
      async (request) => {
        const { alunoId } = request.params;

        const aluno = await prisma.aluno.findUnique({
          where: {
            id: alunoId,
          },
          select: {
            id: true,
            name: true,
            matricula: true,
            cadastroDePessoasFisicas: true,
            dataDeNascimento: true,
            plano: {
              select: {
                id: true,
                nome: true,
                tipo: true,
                valor: true,
                ativo: true,
                duracaoDias: true,
              },
            },
            status: true,
            fichas: {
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
            },
          },
        });

        if (!aluno) {
          throw new BadRequestError("Aluno não encontrado");
        }

        return {
          aluno,
        };
      }
    );
}
