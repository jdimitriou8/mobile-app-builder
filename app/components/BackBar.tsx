import { router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

// Botón "← Volver": regresa si hay pantalla anterior, o va al catálogo.
export function BackBar({ label = "← Volver", fallback = "/catalogo" }: { label?: string; fallback?: string }) {
  return (
    <Pressable
      testID="back"
      accessibilityRole="button"
      onPress={() => (router.canGoBack() ? router.dismissTo(fallback as "/catalogo") : router.replace(fallback as "/catalogo"))}
      style={({ pressed }) => [styles.btn, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignSelf: "flex-start", minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: 22, justifyContent: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark, marginBottom: 10 },
  text: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink },
});
