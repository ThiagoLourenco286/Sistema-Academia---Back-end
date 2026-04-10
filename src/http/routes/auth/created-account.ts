import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../../lib/prisma";
import { UnauthorizedError } from "../_erros/unauthorized-error";
import { hash } from "bcryptjs";

export async function createAccount(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    "/users",
    {
      schema: {
        tags: ["Auth"],
        summary: "Criar nova conta",
        body: z.object({
          name: z.string(),
          email: z.string(),
          password: z.string().min(6),
        }),
      },
    },
    async (request, reply) => {
      const { email, name, password } = await request.body;

      const userWithEmail = await prisma.user.findUnique({
        where: {email}
      })  

      if(userWithEmail){
        throw new UnauthorizedError('Email ja cadastrado.')
      }

      const passwordHash = await hash(password, 6)

      await prisma.user.create({
        data: {
            name,
            email, 
            passwordHash,
            role: 'INSTRUTOR',
        }
      })

      return reply.status(200).send()
    }
  );
}
