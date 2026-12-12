import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

// Aviso cuando no se pudo actualizar con la nube (se reintenta solo, o con el botón).
export function SyncNotice({ error, onRetry }: { error: boolean; onRetry: () => void }) {
  if (!error) return null;
  return (
    <View style={styles.box} accessibilityRole="alert" testID="sync-error">
      <Text style={styles.text}>No pudimos actualizar tus datos. Revisa tu internet.</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.btn}><Text style={styles.btnText}>Reintentar</Text></Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#f6e3e0", borderRadius: 10, padding: 8, marginBottom: 10 },
  text: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.redDark },
  btn: { minHeight: MIN_TOUCH, paddingHorizontal: 12, justifyContent: "center", borderRadius: 12, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.ink },
});
