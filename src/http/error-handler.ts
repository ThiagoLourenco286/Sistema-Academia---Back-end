import { FastifyInstance } from "fastify"
import { ZodError } from "zod"
import { BadRequestError } from "./routes/_erros/badrequest-error"
import { UnauthorizedError } from "./routes/_erros/unauthorized-error"

type FastifyErrorHandler = FastifyInstance['errorHandler']

export const errorHandler: FastifyErrorHandler = (error, request, reply) => {
    if(error instanceof ZodError){
        reply.status(400).send({
            message: 'Erro na validação',
            erros: error.flatten().fieldErrors,
        })
    }

    if(error instanceof BadRequestError){
        reply.status(400).send({
            message: error.message
        })
    }

    if(error instanceof UnauthorizedError){
        reply.status(400).send({
            message: error.message
        })
    }

    reply.status(500).send({message : 'Erro interno no servidor'})
}