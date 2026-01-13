import * as z from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["production", "development"]),
  PORT: z.string().min(4),
  JWT_SECRET: z.string().min(64),
});

export const envConfig = envSchema.parse(Bun.env);
