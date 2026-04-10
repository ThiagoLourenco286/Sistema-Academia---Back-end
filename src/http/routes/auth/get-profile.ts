import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authMiddleware } from "../../middleware/auth";
import { prisma } from "../../../lib/prisma";
import { BadRequestError } from "../_erros/badrequest-error";
import z from "zod";

export async function getProfile(app: FastifyInstance) {
    app.withTypeProvider<ZodTypeProvider>().register(authMiddleware).get('/profile', {
        schema:{
            tags: ['Auth'],
            summary: 'Mostrar os dados do usuario logado',
            security: [{bearerAuth:[]}],
            response: {
                200: z.object({
                    user: z.object({
                        id: z.string(),
                        name: z.string(),
                        email: z.string(),
                        role: z.string()
                    })
                })
            }
        }
    }, async (request, reply)=>{
        const userId = await request.getCurrentUserId()

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            }
        })

        if(!user){
            throw new BadRequestError('Usuario não encontrado')
        }

        return reply.send({user})
    })
}