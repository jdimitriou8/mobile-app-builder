import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { checkAnswer } from "./answerLogic";
import { fetchQuestions, rpc } from "./cloud";
import { useSession } from "./session";

// Preguntas que el asistente no pudo responder (o personas que piden hablar con la tienda).
// Aparecen en la pestaña "Atención" del dueño con el número de contacto.
export type Question = {
  id: number;
  text: string;
  at: string;
  customer: string;
  phone: string;
  reason: "sin_respuesta" | "pidio_contacto";
  status: "pendiente" | "atendida";
  handledAt?: string;
  answer?: string; // respuesta escrita por el dueño
};

type State = {
  questions: Question[];
  addQuestion: (q: { text: string; reason: Question["reason"]; customer?: string; phone?: string }) => Promise<void>;
  markHandled: (id: number) => Promise<void>;
  answerQuestion: (id: number, answer: string) => Promise<void>;
  resetQuestions: () => void;
};

const KEY = "supplefit.questions";
const POLL_MS = 8000;
const Ctx = createContext<State | null>(null);

export function QuestionsProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const cloud = !!session && !session.demo; // la demo nunca toca la nube
  const [questions, setQuestions] = useState<Question[]>([]);
  const dataMode = useRef<"local" | "cloud" | null>(null);

  const refresh = useCallback(async () => {
    if (!cloud) return;
    try {
      const list = await fetchQuestions();
      dataMode.current = "cloud";
      setQuestions(list);
    } catch {
      /* sin conexión: se conserva lo que ya se veía */
    }
  }, [cloud]);

  useEffect(() => {
    let alive = true;
    dataMode.current = null;
    setQuestions([]);
    if (cloud) {
      // El dueño lee todas; a un cliente la base de datos solo le entrega SUS preguntas y respuestas (regla RLS).
      refresh();
      const poll = setInterval(refresh, POLL_MS);
      return () => {
        alive = false;
        clearInterval(poll);
      };
    }
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive) return;
        dataMode.current = "local";
        if (raw) setQuestions(JSON.parse(raw) as Question[]);
      })
      .catch(() => {
        dataMode.current = "local";
      });
    return () => {
      alive = false;
    };
  }, [cloud, refresh]);

  useEffect(() => {
    if (!cloud && dataMode.current === "local") AsyncStorage.setItem(KEY, JSON.stringify(questions)).catch(() => {});
  }, [questions, cloud]);

  const addQuestion = useCallback(
    async (q: { text: string; reason: Question["reason"]; customer?: string; phone?: string }) => {
      if (cloud) {
        await rpc("crear_pregunta", { p_text: q.text, p_reason: q.reason }); // nombre y teléfono salen del perfil, en el servidor
        await refresh();
        return;
      }
      setQuestions((cur) => [{ id: Math.max(0, ...cur.map((x) => x.id)) + 1, text: q.text, reason: q.reason, customer: q.customer ?? "Cliente de prueba", phone: q.phone ?? "", at: new Date().toISOString(), status: "pendiente" }, ...cur]);
    },
    [cloud, refresh],
  );
  const markHandled = useCallback(
    async (id: number) => {
      if (cloud) {
        await rpc("atender_pregunta", { p_id: id });
        await refresh();
        return;
      }
      setQuestions((cur) => cur.map((x) => (x.id === id ? { ...x, status: "atendida", handledAt: new Date().toISOString() } : x)));
    },
    [cloud, refresh],
  );
  const answerQuestion = useCallback(
    async (id: number, answer: string) => {
      const bad = checkAnswer(answer);
      if (bad) throw new Error(bad);
      const txt = answer.trim();
      if (cloud) {
        await rpc("responder_pregunta", { p_id: id, p_answer: txt });
        await refresh();
        return;
      }
      setQuestions((cur) => cur.map((x) => (x.id === id ? { ...x, status: "atendida", handledAt: new Date().toISOString(), answer: txt } : x)));
    },
    [cloud, refresh],
  );
  const resetQuestions = useCallback(() => setQuestions([]), []);

  return <Ctx.Provider value={{ questions, addQuestion, markHandled, answerQuestion, resetQuestions }}>{children}</Ctx.Provider>;
}

export function useQuestions(): State {
  const v = useContext(Ctx);
  if (!v) throw new Error("useQuestions debe usarse dentro de QuestionsProvider");
  return v;
}
