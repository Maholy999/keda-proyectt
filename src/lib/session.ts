import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export type Role = "cliente" | "negocio";
const secret = process.env.SESSION_SECRET;
if (!secret || secret.length < 32) throw Error("SESSION_SECRET inválido");
const key = new TextEncoder().encode(secret);
export async function createSession(s: { id: string; role: Role }) {
  const t = await new SignJWT(s)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key);
  (await cookies()).set("keda_session", t, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 604800,
  });
}
export async function requireRole(role: Role) {
  try {
    const t = (await cookies()).get("keda_session")?.value;
    if (!t) throw 0;
    const { payload } = await jwtVerify(t, key);
    if (payload.role === role && typeof payload.id === "string")
      return payload.id;
  } catch {}
  redirect("/");
}
export async function destroySession() {
  (await cookies()).delete("keda_session");
}
