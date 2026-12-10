"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";

export type AuthState = { error?: string };
const clean = (value: FormDataEntryValue | null) =>
  typeof value === "string" ? value.trim() : "";

async function login(
  table: "negocios" | "clientes",
  field: "email" | "usuario",
  raw: string,
  password: string,
  role: "negocio" | "cliente",
): Promise<AuthState> {
  const { data } = await supabaseAdmin
    .from(table)
    .select("id,password_hash")
    .eq(field, raw.toLowerCase())
    .maybeSingle();
  if (!data || !(await bcrypt.compare(password, data.password_hash)))
    return { error: "Credenciales incorrectas." };
  await createSession({ id: data.id, role });
  redirect(`/${role}`);
}

export async function loginCustomer(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  return login(
    "clientes",
    "usuario",
    clean(form.get("usuario")),
    clean(form.get("password")),
    "cliente",
  );
}
export async function loginBusiness(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  return login(
    "negocios",
    "email",
    clean(form.get("email")),
    clean(form.get("password")),
    "negocio",
  );
}
export async function loginDemoBusiness() {
  await login("negocios", "email", "panaderia@demo.ec", "Demo1234", "negocio");
}
export async function loginDemoCustomer() {
  await login("clientes", "usuario", "cliente_demo", "Demo1234", "cliente");
}
export async function registerCustomer(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const nombre = clean(form.get("nombre")),
    usuario = clean(form.get("usuario")).toLowerCase(),
    password = clean(form.get("password"));
  if (!nombre || usuario.length < 3 || password.length < 6)
    return { error: "Completa todos los campos; contraseña mínimo 6." };
  const { data: existing } = await supabaseAdmin
    .from("clientes")
    .select("id")
    .eq("usuario", usuario)
    .maybeSingle();
  if (existing) return { error: "Ese usuario ya está registrado." };
  const { data, error } = await supabaseAdmin
    .from("clientes")
    .insert({ nombre, usuario, password_hash: await bcrypt.hash(password, 12) })
    .select("id")
    .single();
  if (error || !data) return { error: "No se pudo crear la cuenta." };
  await createSession({ id: data.id, role: "cliente" });
  redirect("/cliente");
}
export async function registerBusiness(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const nombre = clean(form.get("nombre")),
    email = clean(form.get("email")).toLowerCase(),
    password = clean(form.get("password")),
    tipo = clean(form.get("tipo")),
    zona = clean(form.get("zona"));
  if (
    !nombre ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    password.length < 6 ||
    !tipo ||
    !zona
  )
    return { error: "Revisa los campos y la contraseña (mín. 6)." };
  const { data: existing } = await supabaseAdmin
    .from("negocios")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing) return { error: "Ya existe un negocio con ese correo." };
  const { data, error } = await supabaseAdmin
    .from("negocios")
    .insert({
      nombre,
      email,
      password_hash: await bcrypt.hash(password, 12),
      tipo,
      zona,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "No se pudo crear el negocio." };
  await createSession({ id: data.id, role: "negocio" });
  redirect("/negocio");
}
export async function logout() {
  await destroySession();
  redirect("/");
}
