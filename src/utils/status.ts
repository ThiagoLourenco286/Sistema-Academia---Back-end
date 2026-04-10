import z from "zod";

export const statuSchema = z.enum(["ATIVO", "VENCIDO", "CANCELADO"]);

export type Status = z.infer<typeof statuSchema>
