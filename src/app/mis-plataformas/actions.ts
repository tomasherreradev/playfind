"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { findIdsBySlugs } from "@/repositories/streaming-provider-repository";
import { setUserProviders } from "@/repositories/user-streaming-provider-repository";
import { markOnboardingCompleted } from "@/repositories/user-repository";
import { auth } from "@/server/auth/config";
import { SELECTION_COOKIE, sanitizeSlugs } from "@/services/user-selection/selection";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Guarda la selección de plataformas.
 * - Con sesión: en la base (`user_streaming_providers`).
 * - Sin sesión: en la cookie `pf_providers`.
 */
export async function saveSelection(formData: FormData): Promise<void> {
  const selected = sanitizeSlugs(formData.getAll("providers"));
  const session = await auth();

  if (session?.user?.id) {
    const providerIds = await findIdsBySlugs(selected);
    await setUserProviders(session.user.id, providerIds);
    await markOnboardingCompleted(session.user.id);
  } else {
    const store = await cookies();
    store.set(SELECTION_COOKIE, JSON.stringify(selected), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: ONE_YEAR_SECONDS,
    });
  }

  revalidatePath("/");
  revalidatePath("/buscar");
  revalidatePath("/mis-plataformas");

  redirect("/buscar");
}
