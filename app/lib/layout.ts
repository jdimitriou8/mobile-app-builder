import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BAR_GAP, BAR_HEIGHT } from "./layoutConstants";

export { BAR_GAP, BAR_HEIGHT, BAR_SIDE, SIDE } from "./layoutConstants";

// Espacio que el contenido debe dejar libre abajo para que la barra flotante no lo tape.
export function useBarSpace(extra = 16): number {
  const insets = useSafeAreaInsets();
  // En web se lee la zona segura directamente del navegador (CSS env), sin depender de una medición en JavaScript.
  if (Platform.OS === "web") return safe(BAR_HEIGHT + BAR_GAP + extra, "bottom");
  return BAR_HEIGHT + BAR_GAP + insets.bottom + extra;
}

// Suma una zona segura del iPhone (notch arriba, barra de inicio abajo) a un valor en píxeles.
// En web devuelve una expresión CSS; en el celular nativo, usa el valor medido.
export function safe(px: number, side: "top" | "bottom", native = 0): number {
  if (Platform.OS === "web") return `calc(${px}px + env(safe-area-inset-${side}, 0px))` as unknown as number;
  return px + native;
}
