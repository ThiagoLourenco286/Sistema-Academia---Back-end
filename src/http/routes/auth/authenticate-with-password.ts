import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../../lib/prisma";
import { compare } from "bcryptjs";
import { UnauthorizedError } from "../_erros/unauthorized-error";
import { BadRequestError } from "../_erros/badrequest-error";

export async function authenticateWithPassword(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    "/sessions/password",
    {
      schema: {
        tags: ["Auth"],
        summary: "Autenticar o usuario pelo email e senha.",
        body: z.object({
          email: z.string(),
          password: z.string(),
        }),
        response:{
          201: z.object({
            token: z.string()
          })
        }
      },
    },
    async (request, reply) => {
      const { email, password } = await request.body;

      const userWithEmail = await prisma.user.findUnique({
        where: { email },
      });

      if (!userWithEmail) {
        throw new UnauthorizedError('Credenciais invalidas!')
      }

      if (userWithEmail.passwordHash === null) {
        throw new BadRequestError('Não pode fazer login com senha nula')
      }

      const isPasswordValid = await compare(
        password,
        userWithEmail.passwordHash
      );

      if (!isPasswordValid) {
        throw new UnauthorizedError('Credenciais invalidas!')
      }

      const token = await reply.jwtSign(
        {
          sub: userWithEmail.id
        },
        {
          sign: {
            expiresIn: '7d'
          }
        }
      )

      return reply.status(201).send({token})
    }
  );
}
