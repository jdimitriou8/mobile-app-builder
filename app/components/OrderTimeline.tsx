import { StyleSheet, Text, View } from "react-native";
import { formatEventTime } from "../lib/format";
import { Order } from "../lib/orders";
import { STAGES, stageIndex, stageTime } from "../lib/tracking";
import { colors, fonts } from "../lib/theme";

// Línea de tiempo del pedido: cada paso con su hora (sirve para aclarar reclamos).
export function OrderTimeline({ order }: { order: Order }) {
  const cur = order.payment === "verificado" ? stageIndex(order.events) : order.payment === "rechazado" ? 0 : 0;
  const rejectedAt = order.events.find((e) => e.kind === "pago_rechazado")?.at;
  return (
    <View testID="timeline">
      {STAGES.map((s, i) => {
        const at = stageTime(order, i);
        const done = !!at && (order.payment === "verificado" || i === 0);
        const isCur = done && i === cur && !order.deliveredAt && order.payment === "verificado";
        const rejectedHere = order.payment === "rechazado" && i === 1;
        return (
          <View key={s.kind} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, done && styles.dotDone, isCur && styles.dotCur, rejectedHere && styles.dotBad]}>
                <Text style={styles.tick}>{rejectedHere ? "✕" : done ? "✓" : ""}</Text>
              </View>
              {i < STAGES.length - 1 && <View style={[styles.stem, done && i < cur && styles.stemDone]} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 12 }}>
              <Text style={[styles.label, !done && !rejectedHere && { color: colors.muted }]}>{rejectedHere ? "Pago rechazado" : s.label}</Text>
              <Text style={styles.time}>{rejectedHere && rejectedAt ? formatEventTime(rejectedAt, order.createdAt) : done && at ? formatEventTime(at, order.createdAt) : "Pendiente"}</Text>
              {i === 3 && done && order.shippingMethod === "local" && <Text style={styles.guide}>Lo lleva el repartidor local (sin guía)</Text>}
              {i === 3 && order.guide && done && <Text style={styles.guide}>Guía Servientrega (ejemplo): {order.guide}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  rail: { alignItems: "center", width: 22 },
  dot: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#e5ded0", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#cfc6b4" },
  dotDone: { backgroundColor: "#7fbf86", borderColor: "#3f7a48" },
  dotCur: { backgroundColor: colors.red, borderColor: colors.redDark },
  dotBad: { backgroundColor: "#d0605a", borderColor: "#8a2f2a" },
  tick: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  stem: { width: 3, flex: 1, backgroundColor: "#d8d0c0", minHeight: 18 },
  stemDone: { backgroundColor: "#7fbf86" },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  time: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  guide: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.ink, marginTop: 2 },
});
