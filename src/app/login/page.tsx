import { redirect } from "next/navigation";

/**
 * El login vive en la home (`/`). Esta ruta se mantiene por compatibilidad
 * (enlaces antiguos, redirecciones de Auth.js) y reenvía a la home.
 */
export default function LoginRedirectPage() {
  redirect("/");
}
