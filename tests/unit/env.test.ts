import { describe, expect, it } from "vitest";
import { clientSchema, serverSchemaWithRules } from "@/config/env.schema";

const validServer = {
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db?schema=public",
  AUTH_SECRET: "un-secreto-de-desarrollo",
  AUTH_TRUST_HOST: "true",
  TMDB_ACCESS_TOKEN: "token-de-tmdb",
};

describe("serverSchemaWithRules", () => {
  it("acepta una configuración válida", () => {
    const result = serverSchemaWithRules.safeParse(validServer);
    expect(result.success).toBe(true);
  });

  it("rechaza cuando falta DATABASE_URL", () => {
    const { DATABASE_URL: _omit, ...rest } = validServer;
    const result = serverSchemaWithRules.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rechaza una DATABASE_URL que no es URL", () => {
    const result = serverSchemaWithRules.safeParse({
      ...validServer,
      DATABASE_URL: "no-es-una-url",
    });
    expect(result.success).toBe(false);
  });

  it("exige AUTH_SECRET de >= 32 caracteres en producción", () => {
    const result = serverSchemaWithRules.safeParse({
      ...validServer,
      NODE_ENV: "production",
      AUTH_SECRET: "corto",
    });
    expect(result.success).toBe(false);
  });

  it("transforma AUTH_TRUST_HOST a booleano", () => {
    const result = serverSchemaWithRules.safeParse(validServer);
    expect(result.success && result.data.AUTH_TRUST_HOST).toBe(true);
  });
});

describe("clientSchema", () => {
  it("acepta una URL pública válida", () => {
    const result = clientSchema.safeParse({ NEXT_PUBLIC_APP_URL: "http://localhost:3000" });
    expect(result.success).toBe(true);
  });

  it("rechaza una URL pública inválida", () => {
    const result = clientSchema.safeParse({ NEXT_PUBLIC_APP_URL: "localhost" });
    expect(result.success).toBe(false);
  });
});
