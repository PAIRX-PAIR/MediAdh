import { afterEach, describe, expect, it, vi } from "vitest";

async function load(env: Record<string, string>) {
  vi.resetModules();
  for (const key of ["DATA_BACKEND", "GITHUB_DATA_TOKEN", "ALLOW_EPHEMERAL_DATA", "DEMO_SEED"]) vi.stubEnv(key, "");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import("./env");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("base de datos en producción", () => {
  it("sin backend persistente falla en vez de guardar en memoria", async () => {
    const env = await load({ NODE_ENV: "production", DEMO_SEED: "on" });
    expect(() => env.dataBackend()).toThrow(env.ConfigError);
    expect(() => env.isDemoMode()).toThrow(env.ConfigError);
  });

  it("la memoria solo se usa si se pide expresamente, y avisa", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect((await load({ NODE_ENV: "production", ALLOW_EPHEMERAL_DATA: "on" })).dataBackend()).toBe("memory");
    expect((await load({ NODE_ENV: "production", DATA_BACKEND: "memory" })).dataBackend()).toBe("memory");
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("con token usa GitHub, y en desarrollo sigue usando archivos", async () => {
    expect((await load({ NODE_ENV: "production", GITHUB_DATA_TOKEN: "de-prueba" })).dataBackend()).toBe("github");
    expect((await load({ NODE_ENV: "development" })).dataBackend()).toBe("file");
  });
});
