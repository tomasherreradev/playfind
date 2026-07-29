import { describe, expect, it } from "vitest";
import { normalizeProviderName } from "@/lib/normalize";

describe("normalizeProviderName", () => {
  it("normaliza el símbolo + a 'plus'", () => {
    expect(normalizeProviderName("Disney+")).toBe("disney plus");
    expect(normalizeProviderName("Paramount+")).toBe("paramount plus");
    expect(normalizeProviderName("Apple TV+")).toBe("apple tv plus");
  });

  it("trata '+' y 'Plus' de forma equivalente", () => {
    expect(normalizeProviderName("Disney+")).toBe(normalizeProviderName("Disney Plus"));
    expect(normalizeProviderName("Paramount+")).toBe(normalizeProviderName("Paramount Plus"));
  });

  it("colapsa espacios múltiples y recorta extremos", () => {
    expect(normalizeProviderName("   Amazon    Prime   Video   ")).toBe("amazon prime video");
  });

  it("es insensible a mayúsculas/minúsculas", () => {
    expect(normalizeProviderName("NETFLIX")).toBe("netflix");
    expect(normalizeProviderName("nEtFlIx")).toBe("netflix");
  });

  it("elimina tildes/diacríticos", () => {
    expect(normalizeProviderName("Cablevisión Flow")).toBe("cablevision flow");
    expect(normalizeProviderName("Máx")).toBe("max");
  });

  it("devuelve cadena vacía para entradas vacías o de solo espacios", () => {
    expect(normalizeProviderName("")).toBe("");
    expect(normalizeProviderName("    ")).toBe("");
  });

  it("elimina caracteres especiales de forma segura", () => {
    expect(normalizeProviderName("HBO Max!")).toBe("hbo max");
    expect(normalizeProviderName("Mercado_Play (AR)")).toBe("mercado play ar");
  });

  it("es determinista (misma entrada -> misma salida)", () => {
    const a = normalizeProviderName("Apple TV+");
    const b = normalizeProviderName("Apple TV+");
    expect(a).toBe(b);
  });
});
