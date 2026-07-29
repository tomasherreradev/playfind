/**
 * Seed de PlayFinder — Etapa 2.
 *
 * Inserta las 10 plataformas del MVP (región AR) y sus aliases.
 *
 * IDEMPOTENTE: usa `upsert` sobre claves únicas (slug del proveedor y
 * [providerId, normalizedAlias] del alias), por lo que puede ejecutarse varias
 * veces sin duplicar datos.
 *
 * IMPORTANTE: no se cargan IDs de TMDB, logos, app schemes ni deep links.
 * Los campos sin información verificada quedan en `null` y el estado de
 * integración queda en PENDING.
 */
import { PrismaClient } from "@prisma/client";
import { buildProviderSeedData } from "../src/config/platforms";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

/** Usuario de desarrollo pedido para probar el login. */
const DEV_USER = {
  email: "sebastian@playfinder.local",
  displayName: "Sebastian",
  password: "123456",
};

/** Crea/actualiza el usuario de desarrollo de forma idempotente. */
async function seedDevUser(): Promise<void> {
  const passwordHash = await hashPassword(DEV_USER.password);
  await prisma.user.upsert({
    where: { email: DEV_USER.email },
    update: { displayName: DEV_USER.displayName, passwordHash },
    create: {
      email: DEV_USER.email,
      displayName: DEV_USER.displayName,
      passwordHash,
    },
  });
  console.log(`  ✔ Usuario de desarrollo: ${DEV_USER.displayName} (${DEV_USER.email})`);
}

async function main(): Promise<void> {
  const providers = buildProviderSeedData();
  console.log(`🌱 Sembrando ${providers.length} plataformas (región AR)...`);

  for (const provider of providers) {
    const saved = await prisma.streamingProvider.upsert({
      where: { slug: provider.slug },
      // En update NO tocamos tmdb*/logoPath/appScheme para preservar datos
      // verificados que se carguen en el futuro.
      update: {
        name: provider.name,
        normalizedName: provider.normalizedName,
        websiteUrl: provider.websiteUrl,
        displayOrder: provider.displayOrder,
      },
      create: {
        slug: provider.slug,
        name: provider.name,
        normalizedName: provider.normalizedName,
        websiteUrl: provider.websiteUrl,
        displayOrder: provider.displayOrder,
        isEnabled: true,
        integrationStatus: "PENDING",
        // tmdbMovieProviderId / tmdbTvProviderId / logoPath / appScheme => null
      },
    });

    for (const alias of provider.aliases) {
      await prisma.providerAlias.upsert({
        where: {
          providerId_normalizedAlias: {
            providerId: saved.id,
            normalizedAlias: alias.normalizedAlias,
          },
        },
        update: { alias: alias.alias },
        create: {
          providerId: saved.id,
          alias: alias.alias,
          normalizedAlias: alias.normalizedAlias,
        },
      });
    }

    console.log(`  ✔ ${provider.name} (${provider.aliases.length} alias)`);
  }

  console.log("👤 Sembrando usuario de desarrollo...");
  await seedDevUser();

  const [providerCount, aliasCount, userCount] = await Promise.all([
    prisma.streamingProvider.count(),
    prisma.providerAlias.count(),
    prisma.user.count(),
  ]);
  console.log(
    `✅ Seed completado. Plataformas: ${providerCount} · Aliases: ${aliasCount} · Usuarios: ${userCount}.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("❌ Error durante el seed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
