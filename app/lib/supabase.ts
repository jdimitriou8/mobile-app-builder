import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Datos PÚBLICOS del proyecto de Supabase (no son secretos: la seguridad la ponen las reglas RLS de la base de datos).
// NUNCA poner aquí la clave secreta, la clave de administrador ni la contraseña de la base de datos.
export const SUPABASE_URL = "https://gajsavhhtyysubsbpvem.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_E2g-vCU3DsAN4RWXLyWTtA_tU8kzsy3";

// El cliente se crea la primera vez que se usa (ya en el navegador o el celular): al exportar la web
// la página se prepara en un servidor donde no existe el almacenamiento del navegador.
let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    });
  }
  return client;
}

// Mensajes de error en español, sin términos técnicos.
export function authMessage(error: { message?: string; status?: number } | null | undefined): string {
  const m = (error?.message ?? "").toLowerCase();
  if (m.includes("invalid login")) return "Correo o contraseña incorrectos.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Ya existe una cuenta con ese correo. Prueba a entrar.";
  if (m.includes("not confirmed")) return "Primero confirma tu correo: te enviamos un mensaje con un enlace.";
  if (m.includes("password") && m.includes("least")) return "La contraseña es muy corta.";
  if (m.includes("rate limit") || error?.status === 429) return "Hiciste muchos intentos. Espera unos minutos y vuelve a probar.";
  if (m.includes("fetch") || m.includes("network") || m.includes("failed")) return "No pudimos conectar. Revisa tu internet y vuelve a intentar.";
  return "No pudimos completar la acción. Vuelve a intentar.";
}
