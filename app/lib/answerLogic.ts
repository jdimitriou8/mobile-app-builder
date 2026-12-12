// Reglas de la respuesta del dueño a una pregunta (las mismas que aplica la base de datos).
export const MAX_ANSWER = 1000;
export function checkAnswer(raw: string): string | null {
  const t = raw.trim();
  if (!t) return "Escribe una respuesta antes de guardar.";
  if (t.length > MAX_ANSWER) return `La respuesta es muy larga (máximo ${MAX_ANSWER} letras).`;
  return null;
}
