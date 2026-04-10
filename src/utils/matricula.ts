import { prisma } from "../lib/prisma"

export async function generateUniqueMatricula(): Promise<string> {
  while (true) {
    const matricula = Math.floor(10000 + Math.random() * 90000).toString().padStart(5, '0')

    const exists = await prisma.aluno.findUnique({
      where: { matricula }
    })

    if (!exists) {
      return matricula
    }
  }
}