import AsyncStorage from "@react-native-async-storage/async-storage";
import { getSupabase, authMessage } from "./supabase";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

export type Role = "cliente" | "dueno";
export type Session = { role: Role; demo: boolean; email?: string; name?: string };
export type AuthResult = { ok: boolean; message?: string; needsConfirm?: boolean };

type SessionState = {
  session: Session | null;
  loading: boolean;
  startDemo: (role: Role) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, name: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

const KEY = "supplefit.session";
const Ctx = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // El rol de una cuenta real sale de su perfil en la base de datos (nadie se lo puede cambiar desde la app).
  const loadReal = useCallback(async (userId: string, email: string | undefined): Promise<Session | null> => {
    const { data, error } = await getSupabase().from("profiles").select("nombre, rol").eq("id", userId).maybeSingle();
    if (error) return null;
    return { role: data?.rol === "dueno" ? "dueno" : "cliente", demo: false, email, name: data?.nombre || undefined };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await getSupabase().auth.getSession();
        const u = data.session?.user;
        if (u) {
          const real = await loadReal(u.id, u.email);
          if (alive && real) {
            setSession(real);
            return;
          }
        }
        const raw = await AsyncStorage.getItem(KEY);
        if (alive && raw) setSession(JSON.parse(raw) as Session);
      } catch {
        /* sin conexión: se sigue sin sesión */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadReal]);

  // Entra sin registro ni correo: solo para que los compañeros prueben la app.
  const startDemo = useCallback(async (role: Role) => {
    const s: Session = { role, demo: true };
    setSession(s);
    await AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, []);

  // Cambia entre cliente y dueño sin borrar los datos de la demo.
  const switchRole = useCallback(async (role: Role) => {
    const s: Session = { role, demo: true };
    setSession(s);
    await AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const { data, error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (error || !data.user) return { ok: false, message: authMessage(error) };
      const real = await loadReal(data.user.id, data.user.email);
      if (!real) return { ok: false, message: "Entraste, pero no pudimos leer tu perfil. Vuelve a intentar." };
      setSession(real);
      await AsyncStorage.removeItem(KEY).catch(() => {});
      return { ok: true };
    } catch (e) {
      return { ok: false, message: authMessage(e as Error) };
    }
  }, [loadReal]);

  const signUp = useCallback(async (email: string, password: string, name: string): Promise<AuthResult> => {
    try {
      const { data, error } = await getSupabase().auth.signUp({ email: email.trim(), password, options: { data: { nombre: name.trim() } } });
      if (error) return { ok: false, message: authMessage(error) };
      if (!data.session || !data.user) return { ok: true, needsConfirm: true }; // falta confirmar el correo
      const real = await loadReal(data.user.id, data.user.email);
      if (real) setSession(real);
      return { ok: true };
    } catch (e) {
      return { ok: false, message: authMessage(e as Error) };
    }
  }, [loadReal]);

  const signOut = useCallback(async () => {
    setSession(null);
    await AsyncStorage.removeItem(KEY).catch(() => {});
    await getSupabase().auth.signOut().catch(() => {});
  }, []);

  return <Ctx.Provider value={{ session, loading, startDemo, switchRole, signIn, signUp, signOut }}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession debe usarse dentro de SessionProvider");
  return v;
}
