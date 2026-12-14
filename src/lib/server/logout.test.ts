import { describe, expect, it, vi } from "vitest";
import { Db, setDbForTests } from "./store";
import { MemoryRawStore } from "./store/memory";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
}));

const { createSessionToken, SESSION_COOKIE, verifySessionToken } = await import("./auth/session");
const { resolvePrincipal } = await import("./auth/principal");
const { revokeSession } = await import("./services/auth");

describe("cerrar sesión", () => {
  it("anula ese token y sus renovaciones, sin cerrar las demás sesiones", async () => {
    const db = new Db(new MemoryRawStore());
    setDbForTests(db);
    await db.transact(["users"], "seed", ({ users }) => {
      const now = new Date().toISOString();
      users.items.push({
        id: "u1", username: "jefe", displayName: "Jefe", passwordHash: "x", kind: "admin", status: "active", phone: null,
        requestedPositionId: null, registrationNote: null, rejectionReason: null, consentAt: now, consentVersion: null,
        mustChangePassword: false, sessionVersion: 0, failedLogins: 0, lockedUntil: null, createdAt: now, updatedAt: now,
        approvedBy: null, approvedAt: now, lastLoginAt: null, monthlySalary: null, transportAllowance: false,
        seguridadSocialSmi: true, adminScope: "total",
      });
    });
    const statusWith = async (token: string) => {
      jar.set(SESSION_COOKIE, token);
      return (await resolvePrincipal()).status;
    };
    const closed = await createSessionToken("u1", 0);
    const other = await createSessionToken("u1", 0);
    const renewed = await createSessionToken("u1", 0, undefined, (await verifySessionToken(closed))!.sid);
    expect(await statusWith(closed)).toBe("ok");

    await revokeSession(closed);

    expect(await statusWith(closed)).toBe("anonymous");
    expect(await statusWith(renewed)).toBe("anonymous");
    expect(await statusWith(other)).toBe("ok");
  });
});
