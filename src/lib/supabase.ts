import { createClient } from "@supabase/supabase-js";
const configuredUrl = process.env.SUPABASE_URL?.trim(),
  key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!configuredUrl || !key) throw new Error("Faltan credenciales de Supabase.");
const url = configuredUrl.replace(/\/rest\/v1\/?$/, "");
export const supabaseAdmin = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});
