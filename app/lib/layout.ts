import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BAR_GAP, BAR_HEIGHT } from "./layoutConstants";

export { BAR_GAP, BAR_HEIGHT, BAR_SIDE, SIDE } from "./layoutConstants";

// Espacio que el contenido debe dejar libre abajo para que la barra flotante no lo tape.
export function useBarSpace(extra = 16): number {
  const insets = useSafeAreaInsets();
  return BAR_HEIGHT + BAR_GAP + insets.bottom + extra;
}
