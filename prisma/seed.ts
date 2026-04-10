import { faker } from "@faker-js/faker";
import { PrismaPg } from "@prisma/adapter-pg";

import { hash } from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })


function gerarMatricula() {
  return `MAT-${new Date().getFullYear()}-${faker.number.int({
    min: 100000,
    max: 999999,
  })}`;
}

async function seed() {
  // ✅ ordem correta por FK
  await prisma.ficha.deleteMany();
  await prisma.aluno.deleteMany();
  await prisma.plano.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hash("123456", 1);

  // ✅ USERS
  const admin = await prisma.user.create({
    data: {
      name: "Thiago Lourenço",
      email: "thiago.lourenco@gmail.com",
      role: "ADMIN",
      passwordHash,
    },
  });

  const instrutor1 = await prisma.user.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      role: "INSTRUTOR",
      passwordHash,
    },
  });

  const instrutor2 = await prisma.user.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      role: "INSTRUTOR",
      passwordHash,
    },
  });

  // ✅ PLANOS
  const mensal = await prisma.plano.create({
    data: {
      nome: "Plano Mensal",
      tipo: "MENSAL",
      valor: 99.9,
      duracaoDias: 30,
      ativo: true,
    },
  });

  const trimestral = await prisma.plano.create({
    data: {
      nome: "Plano Trimestral",
      tipo: "TRIMESTRAL",
      valor: 269.9,
      duracaoDias: 90,
      ativo: true,
    },
  });

  const anual = await prisma.plano.create({
    data: {
      nome: "Plano Anual",
      tipo: "ANUAL",
      valor: 999.9,
      duracaoDias: 365,
      ativo: true,
    },
  });

  // ✅ ALUNOS
  await prisma.aluno.create({
    data: {
      name: faker.person.fullName(),
      matricula: gerarMatricula(), // ✅ FIX
      cadastroDePessoasFisicas: "95624295634",
      dataDeNascimento: faker.date.birthdate(),
      planoId: trimestral.id,
      status: "ATIVO",
      fichas: {
        create: {
          titulo: "Ficha 1",
          fichaTreino: faker.lorem.lines({ min: 1, max: 9 }),
          createdAt: faker.date.recent(),
          professorId: instrutor1.id,
        },
      },
    },
  });

  await prisma.aluno.create({
    data: {
      name: faker.person.fullName(),
      matricula: gerarMatricula(), // ✅ FIX
      cadastroDePessoasFisicas: "18524818791",
      dataDeNascimento: faker.date.birthdate(),
      planoId: mensal.id,
      status: "VENCIDO",
      fichas: {
        create: {
          titulo: "Ficha 1",
          fichaTreino: faker.lorem.lines({ min: 1, max: 9 }),
          createdAt: faker.date.recent(),
          professorId: admin.id,
        },
      },
    },
  });

  await prisma.aluno.create({
    data: {
      name: faker.person.fullName(),
      matricula: gerarMatricula(), // ✅ FIX
      cadastroDePessoasFisicas: "15849306676",
      dataDeNascimento: faker.date.birthdate(),
      planoId: anual.id,
      status: "ATIVO",
      fichas: {
        create: {
          titulo: "Ficha 1",
          fichaTreino: faker.lorem.lines({ min: 1, max: 9 }),
          createdAt: faker.date.recent(),
          professorId: instrutor2.id,
        },
      },
    },
  });
}

seed()
  .then(() => console.log("✅ Database seeded!"))
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
