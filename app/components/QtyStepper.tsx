import { Pressable, StyleSheet, Text, View } from "react-native";
import { MAX_QTY } from "../lib/pricing";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

type Props = { qty: number; onChange: (qty: number) => void };

// Selector de cantidad con botones grandes (− y +).
export function QtyStepper({ qty, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Pressable testID="qty-minus" accessibilityRole="button" accessibilityLabel="Quitar una unidad" disabled={qty <= 1} onPress={() => onChange(qty - 1)} style={({ pressed }) => [styles.btn, qty <= 1 && styles.off, pressed && styles.pressed]}>
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.qty} testID="qty-value">{qty}</Text>
      <Pressable testID="qty-plus" accessibilityRole="button" accessibilityLabel="Agregar una unidad" disabled={qty >= MAX_QTY} onPress={() => onChange(qty + 1)} style={({ pressed }) => [styles.btn, qty >= MAX_QTY && styles.off, pressed && styles.pressed]}>
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  btn: { width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: 12, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark, alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.4 },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  sign: { fontFamily: fonts.title, fontSize: 20, color: colors.ink },
  qty: { fontFamily: fonts.title, fontSize: 18, minWidth: 30, textAlign: "center", color: colors.ink },
});
