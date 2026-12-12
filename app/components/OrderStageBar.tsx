import { StyleSheet, View } from "react-native";
import { Order } from "../lib/orders";
import { STAGES, stageIndex } from "../lib/tracking";

// Barrita de avance: 6 tramos, los cumplidos en verde.
export function OrderStageBar({ order }: { order: Order }) {
  const cur = order.payment === "verificado" ? stageIndex(order.events) : 0;
  const bad = order.payment === "rechazado";
  return (
    <View style={styles.row} accessibilityLabel={`Etapa ${cur + 1} de ${STAGES.length}`}>
      {STAGES.map((s, i) => <View key={s.kind} style={[styles.seg, bad ? (i === 0 ? styles.bad : null) : i <= cur && styles.on]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 3, marginTop: 8 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: "#e0d8c8" },
  on: { backgroundColor: "#5fa56a" },
  bad: { backgroundColor: "#d0605a" },
});
