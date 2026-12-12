import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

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
};

type State = {
  questions: Question[];
  addQuestion: (q: Omit<Question, "id" | "at" | "status">) => void;
  markHandled: (id: number) => void;
  resetQuestions: () => void;
};

const KEY = "supplefit.questions";
const Ctx = createContext<State | null>(null);

export function QuestionsProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setQuestions(JSON.parse(raw) as Question[]))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(questions)).catch(() => {});
  }, [questions, loaded]);

  const addQuestion = useCallback((q: Omit<Question, "id" | "at" | "status">) => {
    setQuestions((cur) => [{ ...q, id: Math.max(0, ...cur.map((x) => x.id)) + 1, at: new Date().toISOString(), status: "pendiente" }, ...cur]);
  }, []);
  const markHandled = useCallback((id: number) => setQuestions((cur) => cur.map((x) => (x.id === id ? { ...x, status: "atendida", handledAt: new Date().toISOString() } : x))), []);
  const resetQuestions = useCallback(() => setQuestions([]), []);

  return <Ctx.Provider value={{ questions, addQuestion, markHandled, resetQuestions }}>{children}</Ctx.Provider>;
}

export function useQuestions(): State {
  const v = useContext(Ctx);
  if (!v) throw new Error("useQuestions debe usarse dentro de QuestionsProvider");
  return v;
}
