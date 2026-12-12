import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";
import { formatWindow } from "../lib/format";
import { DELAY_PROMISE, estimateWindow, SHIPPING, SHIPPING_METHODS, ShippingMethod } from "../lib/shipping";

// Elige cómo recibir el pedido: Servientrega o repartidor local.
export function ShippingPicker({ value, onChange }: { value: ShippingMethod; onChange: (m: ShippingMethod) => void }) {
  return (
    <View testID="shipping-picker">
      <Text style={styles.h}>¿Cómo quieres recibirlo?</Text>
      {SHIPPING_METHODS.map((m) => {
        const s = SHIPPING[m];
        const on = value === m;
        const w = estimateWindow(m, new Date());
        return (
          <Pressable key={m} testID={`ship-${m}`} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(m)} style={({ pressed }) => [styles.opt, on && styles.on, pressed && { transform: [{ translateY: 2 }] }]}>
            <View style={[styles.radio, on && styles.radioOn]}>{on && <Text style={styles.tick}>✓</Text>}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{s.label}</Text>
              <Text style={styles.sub}>{s.estimate} · llegaría {formatWindow(w.from, w.to)}</Text>
            </View>
            <Text style={styles.cost}>${s.cost}</Text>
          </Pressable>
        );
      })}
      <Text style={styles.promise}>🎁 {DELAY_PROMISE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { fontFamily: fonts.title, fontSize: 15, color: colors.ink, marginTop: 16, marginBottom: 6 },
  opt: { minHeight: MIN_TOUCH + 12, flexDirection: "row", alignItems: "center", gap: 10, padding: 10, marginBottom: 8, borderRadius: 12, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark },
  on: { borderColor: colors.red, borderBottomColor: colors.redDark, backgroundColor: "#f7e7e4" },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.lineDark, alignItems: "center", justifyContent: "center" },
  radioOn: { backgroundColor: colors.red, borderColor: colors.redDark },
  tick: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  cost: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.red },
  promise: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft },
});
