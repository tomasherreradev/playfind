import { beforeEach, describe, expect, it, vi } from "vitest";

// Se mockea la capa de acceso a datos: los tests unitarios NO tocan MySQL.
vi.mock("@/server/db/prisma", () => ({
  prisma: {
    streamingProvider: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
  },
}));

import type { StreamingProvider } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import {
  countEnabled,
  findAllEnabled,
  findBySlug,
  findById,
} from "@/repositories/streaming-provider-repository";

const mockedFindMany = vi.mocked(prisma.streamingProvider.findMany);
const mockedFindUnique = vi.mocked(prisma.streamingProvider.findUnique);
const mockedCount = vi.mocked(prisma.streamingProvider.count);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("streamingProviderRepository", () => {
  it("findAllEnabled devuelve solo habilitadas y ordenadas por displayOrder", async () => {
    const rows = [{ slug: "netflix" }, { slug: "max" }] as unknown as StreamingProvider[];
    mockedFindMany.mockResolvedValue(rows);

    const result = await findAllEnabled();

    expect(result).toBe(rows);
    expect(mockedFindMany).toHaveBeenCalledWith({
      where: { isEnabled: true },
      orderBy: { displayOrder: "asc" },
    });
  });

  it("findBySlug devuelve la plataforma encontrada", async () => {
    const provider = { slug: "netflix" } as unknown as StreamingProvider;
    mockedFindUnique.mockResolvedValue(provider);

    const result = await findBySlug("netflix");

    expect(result).toBe(provider);
    expect(mockedFindUnique).toHaveBeenCalledWith({ where: { slug: "netflix" } });
  });

  it("findBySlug devuelve null cuando el slug no existe", async () => {
    mockedFindUnique.mockResolvedValue(null);
    const result = await findBySlug("no-existe");
    expect(result).toBeNull();
  });

  it("findById delega en findUnique por id", async () => {
    mockedFindUnique.mockResolvedValue(null);
    const result = await findById("abc");
    expect(result).toBeNull();
    expect(mockedFindUnique).toHaveBeenCalledWith({ where: { id: "abc" } });
  });

  it("countEnabled cuenta solo habilitadas", async () => {
    mockedCount.mockResolvedValue(10);
    const result = await countEnabled();
    expect(result).toBe(10);
    expect(mockedCount).toHaveBeenCalledWith({ where: { isEnabled: true } });
  });
});
