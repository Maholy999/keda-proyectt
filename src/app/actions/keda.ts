"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
const t = (f: FormData, k: string) => String(f.get(k) || "").trim();
const n = (f: FormData, k: string) => Number(t(f, k));
export async function createOffer(
  _: { error?: string; ok?: string },
  f: FormData,
) {
  const negocio_id = await requireRole("negocio");
  const titulo = t(f, "titulo"),
    precio_original = n(f, "precio_original"),
    precio_oferta = n(f, "precio_oferta"),
    cantidad_total = n(f, "cantidad_total"),
    hora_limite = t(f, "hora_limite");
  if (
    !titulo ||
    !t(f, "descripcion") ||
    t(f, "descripcion").length > 300 ||
    precio_oferta <= 0 ||
    precio_oferta >= precio_original ||
    cantidad_total < 1 ||
    !hora_limite
  )
    return { error: "Revisa precios, cantidad y hora límite." };
  const { error } = await supabaseAdmin
    .from("ofertas")
    .insert({
      negocio_id,
      titulo,
      descripcion: t(f, "descripcion"),
      precio_original,
      precio_oferta,
      cantidad_total,
      cantidad_disponible: cantidad_total,
      hora_limite: new Date(hora_limite).toISOString(),
      estado: "activa",
      imagen: t(f, "imagen") || null,
    });
  if (error) return { error: "No se pudo publicar la oferta." };
  revalidatePath("/negocio");
  revalidatePath("/cliente");
  return { ok: "Oferta publicada." };
}
export async function changeOffer(
  _: { error?: string; ok?: string },
  f: FormData,
) {
  const negocio_id = await requireRole("negocio");
  const id = t(f, "id"),
    action = t(f, "action");
  const { data } = await supabaseAdmin
    .from("ofertas")
    .select("id")
    .eq("id", id)
    .eq("negocio_id", negocio_id)
    .maybeSingle();
  if (!data) return { error: "No puedes modificar esta oferta." };
  if (action === "delete") {
    await supabaseAdmin
      .from("reservas")
      .update({ estado: "cancelada" })
      .eq("oferta_id", id)
      .eq("estado", "pendiente");
    await supabaseAdmin.from("ofertas").delete().eq("id", id);
  } else if (action === "toggle") {
    const estado = t(f, "estado") === "activa" ? "pausada" : "activa";
    await supabaseAdmin.from("ofertas").update({ estado }).eq("id", id);
  } else {
    const titulo = t(f, "titulo"),
      po = n(f, "precio_original"),
      pf = n(f, "precio_oferta"),
      cantidad = n(f, "cantidad_total");
    if (!titulo || !t(f, "descripcion") || t(f, "descripcion").length > 300 || pf <= 0 || pf >= po || cantidad < 1)
      return { error: "Datos de oferta inválidos." };
    await supabaseAdmin
      .from("ofertas")
      .update({
        titulo,
        descripcion: t(f, "descripcion"),
        precio_original: po,
        precio_oferta: pf,
        cantidad_total: cantidad,
        cantidad_disponible: cantidad,
        hora_limite: new Date(t(f, "hora_limite")).toISOString(),
        imagen: t(f, "imagen") || null,
      })
      .eq("id", id);
  }
  revalidatePath("/negocio");
  revalidatePath("/cliente");
  return { ok: "Oferta actualizada." };
}
export async function reserveOffer(
  _: { error?: string; code?: string },
  f: FormData,
) {
  const cliente = await requireRole("cliente");
  const { data, error } = await supabaseAdmin.rpc("reservar_oferta", {
    oferta: t(f, "oferta"),
    cliente,
    cantidad_solicitada: n(f, "cantidad"),
  });
  if (error) {
    revalidatePath("/cliente");
    return { error: error.message };
  }
  revalidatePath("/cliente");
  revalidatePath("/negocio");
  return { code: data.codigo_retiro };
}
export async function cancelReservation(
  _: { error?: string; ok?: string },
  f: FormData,
) {
  const cliente = await requireRole("cliente");
  const id = t(f, "id");
  const { data } = await supabaseAdmin
    .from("reservas")
    .select("id")
    .eq("id", id)
    .eq("cliente_id", cliente)
    .maybeSingle();
  if (!data) return { error: "No puedes cancelar esta reserva." };
  const { error } = await supabaseAdmin.rpc("cancelar_reserva", {
    reserva_id: id,
  });
  if (error) return { error: error.message };
  revalidatePath("/cliente");
  revalidatePath("/negocio");
  return { ok: "Reserva cancelada." };
}
export async function markCollected(
  _: { error?: string; ok?: string },
  f: FormData,
) {
  const negocio = await requireRole("negocio");
  const id = t(f, "id");
  const { data } = await supabaseAdmin
    .from("reservas")
    .select("id,ofertas!inner(negocio_id)")
    .eq("id", id)
    .eq("ofertas.negocio_id", negocio)
    .maybeSingle();
  if (!data) return { error: "No tienes permiso." };
  const { error } = await supabaseAdmin
    .from("reservas")
    .update({ estado: "retirada" })
    .eq("id", id)
    .eq("estado", "pendiente");
  if (error) return { error: "No se pudo actualizar." };
  revalidatePath("/negocio");
  return { ok: "Retiro marcado." };
}
export async function updateProfile(
  _: { error?: string; ok?: string },
  f: FormData,
) {
  const id = await requireRole("negocio");
  const { error } = await supabaseAdmin
    .from("negocios")
    .update({
      nombre: t(f, "nombre"),
      tipo: t(f, "tipo"),
      zona: t(f, "zona"),
      descripcion: t(f, "descripcion") || null,
      direccion_referencia: t(f, "direccion_referencia") || null,
      imagen: t(f, "imagen") || null,
    })
    .eq("id", id);
  if (error) return { error: "No se pudo guardar el perfil." };
  revalidatePath("/negocio");
  revalidatePath("/cliente");
  return { ok: "Perfil guardado." };
}
