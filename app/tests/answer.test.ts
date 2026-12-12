import { describe, expect, it } from "vitest";
import { checkAnswer, MAX_ANSWER } from "../lib/answerLogic";
import { rowToQuestion } from "../lib/cloud";

describe("respuesta del dueño", () => {
  it("rechaza respuestas vacías o solo espacios", () => {
    expect(checkAnswer("")).not.toBeNull();
    expect(checkAnswer("    ")).not.toBeNull();
  });
  it("acepta una respuesta normal", () => expect(checkAnswer("Sí, enviamos a Quito.")).toBeNull());
  it("rechaza respuestas de más de 1000 letras", () => {
    expect(checkAnswer("x".repeat(MAX_ANSWER))).toBeNull();
    expect(checkAnswer("x".repeat(MAX_ANSWER + 1))).not.toBeNull();
  });
  it("la fila de la nube trae la respuesta (o nada si aún no hay)", () => {
    const base = { id: 3, text: "¿Hay fresa?", created_at: "2026-01-01T10:00:00Z", customer: "Ana", phone: "+593", reason: "sin_respuesta", status: "pendiente", handled_at: null, answer: null };
    expect(rowToQuestion(base).answer).toBeUndefined();
    expect(rowToQuestion({ ...base, status: "atendida", answer: "Sí" }).answer).toBe("Sí");
  });
});
