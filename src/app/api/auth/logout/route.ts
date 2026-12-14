import { clearSessionCookie, readSessionToken } from "@/lib/server/auth/session";
import { json } from "@/lib/server/http";
import { route } from "@/lib/server/route";
import { revokeSession } from "@/lib/server/services/auth";

export const POST = route({ access: "public", manageSession: true, allowImpersonated: true }, async () => {
  const token = await readSessionToken();
  await clearSessionCookie();
  // La cookie ya se borró: si falla la escritura, la salida igual cuenta.
  if (token) await revokeSession(token).catch((error) => console.error("No se pudo revocar la sesión", error));
  return json({ ok: true });
});
