import { ReactNode } from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardOpen } from "../lib/keyboard";
import { BAR_GAP, BAR_HEIGHT, BAR_SIDE, safe } from "../lib/layout";

// Contenedor de la barra flotante estilo iPhone: píldora de vidrio translúcido, separada de los bordes.
// En web usa backdrop-filter (desenfoque); si el navegador no lo soporta queda un fondo casi opaco, también legible.
export function GlassBar({ children, testID }: { children: ReactNode; testID?: string }) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardOpen();
  if (keyboard) return null; // con el teclado abierto la barra se oculta
  const glass = (Platform.OS === "web" ? { backdropFilter: "blur(18px) saturate(170%)", WebkitBackdropFilter: "blur(18px) saturate(170%)" } : {}) as ViewStyle;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: safe(BAR_GAP, "bottom", insets.bottom) }]}>
      <View testID={testID} style={[styles.glass, glass]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: BAR_SIDE, right: BAR_SIDE, alignItems: "stretch" },
  glass: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: BAR_HEIGHT,
    padding: 6,
    borderRadius: 999,
    backgroundColor: "rgba(251,248,242,0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    shadowColor: "#171414",
    shadowOpacity: 0.22,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
});
