import fastifyCors from "@fastify/cors";
import fastifySwaggerUi from "@fastify/swagger-ui";
import { fastify } from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { authenticateWithPassword } from "./routes/auth/authenticate-with-password";
import fastifySwagger from "@fastify/swagger";
import { errorHandler } from "./error-handler";
import fastifyJwt from "@fastify/jwt";
import { createAccount } from "./routes/auth/created-account";
import { requestPasswordRecover } from "./routes/auth/request-password-recover";
import { resetPassword } from "./routes/auth/reset-password";
import { getAlunos } from "./routes/alunos/get-alunos";
import { getDatailsAlunos } from "./routes/alunos/get-details-aluno";
import { createAluno } from "./routes/alunos/create-aluno";
import { updateAluno } from "./routes/alunos/update-aluno";
import { getProfile } from "./routes/auth/get-profile";
import { deleteAluno } from "./routes/alunos/delete-aluno";
import { createNewFicha } from "./routes/ficha_treino/create-new-ficha";
import { getFichas } from "./routes/ficha_treino/get-fichas";
import { getDetailsFichas } from "./routes/ficha_treino/get-details-ficha";
import { deleteFichas } from "./routes/ficha_treino/delete-ficha";
import { updateFicha } from "./routes/ficha_treino/update-ficha";
import { Home } from "./routes/home/home";

const app = fastify().withTypeProvider<ZodTypeProvider>();

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.setErrorHandler(errorHandler);

app.register(fastifyCors);

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "Sistema Academia",
      description: "Sistema basico para pratica",
      version: "1.0.0",
    },
    components:{
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    servers: []
  },
  transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUi, {
  routePrefix: "/docs",
});

app.register(fastifyJwt, {
  secret: "jwt-secret",
});

app.register(createAccount);
app.register(authenticateWithPassword)
app.register(getProfile)
app.register(requestPasswordRecover)
app.register(resetPassword)

app.register(getAlunos)
app.register(getDatailsAlunos)
app.register(deleteAluno)
app.register(createAluno)
app.register(updateAluno)

app.register(createNewFicha)
app.register(deleteFichas)
app.register(getFichas)
app.register(getDetailsFichas)
app.register(updateFicha)

app.register(Home)

app.listen({ port: 3333 }).then(() => {
  console.log("HTTP server running!");
});
