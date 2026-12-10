import { requireRole } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
import BusinessView from "@/components/business-view";
export const dynamic = "force-dynamic";
export default async function Page() {
  const id = await requireRole("negocio");
  const [{ data: business }, { data: offers }] =
    await Promise.all([
      supabaseAdmin
        .from("negocios")
        .select("id,nombre,tipo,zona,descripcion,imagen,direccion_referencia")
        .eq("id", id)
        .single(),
      supabaseAdmin.from("ofertas").select("*").eq("negocio_id", id),
    ]);
  if (!business) return null;
  return (
    <BusinessView
      business={business}
      offers={offers || []}
    />
  );
}
