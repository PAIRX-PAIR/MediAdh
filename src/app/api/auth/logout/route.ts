import { clearSessionCookie, readSessionToken } from "@/lib/server/auth/session";
import { json } from "@/lib/server/http";
import { route } from "@/lib/server/route";
import { revokeSession } from "@/lib/server/services/auth";

export const POST = route({ access: "public", manageSession: true, allowImpersonated: true }, async () => {
  const token = await readSessionToken();
  await clearSessionCookie();
  if (token) await revokeSession(token);
  return json({ ok: true });
});
