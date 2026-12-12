import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

export type Role = "cliente" | "dueno";
export type Session = { role: Role; demo: boolean };

type SessionState = {
  session: Session | null;
  loading: boolean;
  startDemo: (role: Role) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
};

const KEY = "supplefit.session";
const Ctx = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setSession(JSON.parse(raw) as Session);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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

  const signOut = useCallback(async () => {
    setSession(null);
    await AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  return <Ctx.Provider value={{ session, loading, startDemo, switchRole, signOut }}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession debe usarse dentro de SessionProvider");
  return v;
}
