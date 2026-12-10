import { requireRole } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
import ClientView from "@/components/client-view";
export const dynamic = "force-dynamic";
export default async function Page() {
  const id = await requireRole("cliente");
  const [{ data: ofertas }, { data: reservas }] = await Promise.all([
    supabaseAdmin
      .from("ofertas")
      .select("*,negocios(nombre,tipo,zona)")
      .eq("estado", "activa")
      .gt("hora_limite", new Date().toISOString())
      .gt("cantidad_disponible", 0)
      .order("hora_limite"),
    supabaseAdmin
      .from("reservas")
      .select("*,ofertas(titulo,precio_oferta)")
      .eq("cliente_id", id)
      .order("created_at", { ascending: false }),
  ]);
  return <ClientView offers={ofertas || []} reservations={reservas || []} />;
}
