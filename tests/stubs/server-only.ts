// Stub de "server-only" para el entorno de tests (Vitest / Node).
//
// El paquete real lanza un error cuando se importa fuera del bundling RSC de
// Next.js (no aplica la condición de exports "react-server"). En tests solo
// necesitamos que sea un módulo vacío sin efectos. Ver vitest.config.ts (alias).
export {};
