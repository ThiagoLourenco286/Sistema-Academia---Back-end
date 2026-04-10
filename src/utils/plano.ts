import z from "zod"

export const planoTipoSchema = z.enum([
  "MENSAL",
  "TRIMESTRAL",
  "ANUAL",
  "PERSONALIZADO",
])

export type PlanoTipo = z.infer<typeof planoTipoSchema>
