import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../../lib/prisma";

export async function requestPasswordRecover(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    "/password/recover",
    {
      schema: {
        tags: ["Auth"],
        summary: "Solicitação para trocar de senha",
        body: z.object({
          email: z.string(),
        }),
        response: {
            201: z.null()
        }
      },
    },
    async (request, reply) => {
      const { email } = await request.body;

      const userWithEmail = await prisma.user.findUnique({
        where: {
          email,
        },
      });

      if (!userWithEmail) {
        return reply.status(201).send();
      }

      const {id: code} = await prisma.token.create({
        data: {
            type: 'PASSWORD_RECOVER',
            userId: userWithEmail.id
        }
      }) 

      // Local aonde será enviado o email com o nodlemail

      return reply.status(201).send()
    }
  );
}
