  import fp from "fastify-plugin";
  import { prisma } from "../../lib/prisma";

  export const authMiddleware = fp(async (app) => {
    app.addHook("preHandler", async (request, reply) => {
      request.getCurrentUserId = async () => {
        try {
          const { sub } = await request.jwtVerify<{ sub: string }>();
          return sub;
        } catch {
          reply.code(401).send({ message: "Token inválido" });
          throw new Error("Unauthorized");
        }
      };
    });
  });