const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// Fecha corta en español, ej.: "12 dic 2026". Si la fecha no es válida devuelve "".
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// Fecha y hora (24 h, hora local del dispositivo), ej.: "12 dic 2026, 14:35". Sirve para reclamos.
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatDate(iso)}, ${hh}:${mm}`;
}

// Hora con segundos, ej.: "14:08:25". En la demo los pasos duran segundos.
export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// Hora de un evento: solo la hora si es el mismo día que `ref`; si no, con fecha corta.
export function formatEventTime(iso: string, ref: string): string {
  const a = new Date(iso);
  const b = new Date(ref);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return "";
  const sameDay = a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  return sameDay ? formatTime(iso) : `${formatDate(iso)}, ${formatTime(iso).slice(0, 5)}`;
}

// Entrega estimada en español: "el 15 dic 2026" o "entre el 14 dic 2026 y el 15 dic 2026".
export function formatWindow(from: Date, to: Date): string {
  const a = formatDate(from.toISOString());
  const b = formatDate(to.toISOString());
  return a === b ? `el ${a}` : `entre el ${a} y el ${b}`;
}
