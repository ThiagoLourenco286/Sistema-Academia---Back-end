import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authMiddleware } from "../../middleware/auth";
import { prisma } from "../../../lib/prisma";
import { UnauthorizedError } from "../_erros/unauthorized-error";

export async function Home(app: FastifyInstance) {
    app.withTypeProvider<ZodTypeProvider>().register(authMiddleware).get('/', {
        schema: {
            tags: ['Home'],
            summary: 'Mostrar todos os dados',
            response:{

            }
        }
    }, async(request, reply)=>{

        const userId = await request.getCurrentUserId()

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }
        })

        if(user?.role !== 'ADMIN'){
            throw new UnauthorizedError('Acesso permitido apenas para admin')
        }

        const totalAlunos = await prisma.aluno.count()
        const ativos = await prisma.aluno.count({where: {status: 'ATIVO'} })
        const cancelados = await prisma.aluno.count({where: {status: 'CANCELADO'} })
        const vencidos = await prisma.aluno.count({where: {status: 'VENCIDO'} })

        const planos = await prisma.plano.findMany({
            where: {ativo: true},
            include:{
                alunos: {
                    select: {
                        status: true
                    }
                }
            }
        })

        const planoDashboard = planos.map((plano)=>{
            const total = plano.alunos.length
            const ativoPlano = plano.alunos.filter(a => a.status === 'ATIVO').length

            return{
                id: plano.id,
                nome: plano.nome,
                tipo: plano.tipo,
                valor: plano.valor,
                ativos: ativoPlano,
                faturamento: ativoPlano * Number(plano.valor),
                percentualAtivo: total > 0 ? Number(((ativoPlano / total) * 100).toFixed(2)) : 0
            }
        })

        const faturamentoTotal = planoDashboard.reduce((acc, plano)=> acc + plano.faturamento, 0)

        return reply.send({
            alunos: {
                total: totalAlunos,
                ativos,
                vencidos,
                cancelados,
                percentualAtivos: totalAlunos > 0 ? Number(((ativos / totalAlunos) * 100).toFixed(2)) : 0
            },
            faturamentoTotal,
            planos: planoDashboard
        })

    })
}