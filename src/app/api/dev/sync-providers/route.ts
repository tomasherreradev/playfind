/**
 * Endpoint de DESARROLLO para sincronizar los IDs de proveedores con TMDB.
 * Deshabilitado en producción. No expone secretos.
 */
import { NextResponse } from "next/server";
import { syncProvidersWithTmdb } from "@/services/providers/provider-sync";
import { toSafeMessage } from "@/lib/redact";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "No disponible en producción." }, { status: 403 });
  }

  try {
    const results = await syncProvidersWithTmdb();
    const matched = results.filter((result) => result.matched).length;
    return NextResponse.json({ ok: true, matched, total: results.length, results });
  } catch (error) {
    return NextResponse.json({ ok: false, error: toSafeMessage(error) }, { status: 502 });
  }
}
