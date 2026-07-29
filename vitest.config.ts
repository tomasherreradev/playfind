import { resolve } from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globals: false,
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
      // "server-only" lanza error fuera del bundling RSC de Next.js: en tests
      // lo reemplazamos por un módulo vacío sin efectos.
      "server-only": resolve(import.meta.dirname, "tests/stubs/server-only.ts"),
    },
  },
});
