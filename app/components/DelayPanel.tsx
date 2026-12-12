import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { canReportDelay, delayVerdict, deadline, orderEstimate } from "../lib/delay";
import { formatDateTime, formatWindow } from "../lib/format";
import { Order, useOrders } from "../lib/orders";
import { colors, fonts } from "../lib/theme";
import { Button } from "./Button";

// Reporte de demora (SIMULADO en la demo): lo hace el cliente; el dueño lo revisa y responde.
export function DelayPanel({ order, owner }: { order: Order; owner: boolean }) {
  const { reportDelay, resolveDelay, now, cloud } = useOrders();
  const [err, setErr] = useState("");
  const act = (p: Promise<void>) => { setErr(""); p.catch(() => setErr("No pudimos completar la acción. Vuelve a intentar.")); };
  if (order.payment !== "verificado") return null;
  const r = order.delayReport;
  const est = orderEstimate(order);
  const when = formatWindow(est.from, est.to);

  // ----- Cliente -----
  if (!owner) {
    if (!r && order.deliveredAt) return null;
    return (
      <View style={styles.box} testID="delay-panel">
        <Text style={styles.h}>¿Se demoró tu pedido?</Text>
        {err ? <Text style={styles.text} accessibilityRole="alert">{err}</Text> : null}
        {r ? (
          <>
            <Text style={styles.text} testID="delay-status">Reportaste la demora el {formatDateTime(r.at)}.{" "}
              {!r.resolution ? "La tienda ya recibió el aviso y lo está revisando." : r.resolution.outcome === "bonificacion" ? "La tienda confirmó la demora y te ofrece un 10% de descuento en tu próxima compra (ejemplo). ¡Gracias por avisar!" : "La tienda revisó tu pedido: llegó dentro de la fecha estimada, por eso no aplica bonificación."}</Text>
          </>
        ) : canReportDelay(order, now) ? (
          <>
            <Text style={styles.text}>Pasó la fecha estimada ({when}). Avísale a la tienda y la revisará.</Text>
            <Button testID="report-delay" label="Reportar demora" onPress={() => act(reportDelay(order.id, false))} style={{ marginTop: 8 }} />
          </>
        ) : (
          <>
            <Text style={styles.text}>Podrás reportar una demora si el pedido no llega {when}.</Text>
            {!cloud && <View style={styles.demo}>
              <Text style={styles.demoTitle}>Solo para la demo (los pedidos llegan en segundos)</Text>
              <Button testID="report-delay-demo" label="Simular que ya pasó la fecha estimada y reportar" variant="light" onPress={() => act(reportDelay(order.id, true))} style={{ marginTop: 6 }} />
            </View>}
          </>
        )}
      </View>
    );
  }

  // ----- Dueño -----
  if (!r) return null;
  const v = delayVerdict(order);
  return (
    <View style={[styles.box, { borderLeftWidth: 5, borderLeftColor: v.justified ? "#e0a93c" : "#5fa56a" }]} testID="delay-panel">
      <Text style={styles.h}>🔔 El cliente reportó demora</Text>
      <Text style={styles.text}>Reportó el {formatDateTime(r.at)}. Entrega estimada: {when} (límite {formatDateTime(deadline(order).toISOString()).split(",")[0]}).</Text>
      <Text style={styles.text}>Estado actual: {order.deliveredAt ? `entregado el ${formatDateTime(order.deliveredAt)}` : "aún no entregado"}.</Text>
      <Text style={[styles.verdict, { color: v.justified ? "#8a5a00" : "#2f5a35" }]} testID="delay-verdict">{v.justified ? "⚠️ " : "✓ "}{v.text}</Text>
      {err ? <Text style={styles.text} accessibilityRole="alert">{err}</Text> : null}
      {r.resolution ? (
        <Text style={styles.text}>Respondido el {formatDateTime(r.resolution.at)}: {r.resolution.outcome === "bonificacion" ? "se ofreció 10% de descuento." : "se explicó que no hubo demora."}</Text>
      ) : (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          <Button testID="resolve-bonus" label="Ofrecer 10% de descuento" onPress={() => act(resolveDelay(order.id, "bonificacion"))} style={{ flex: 1 }} />
          <Button testID="resolve-none" label="No hubo demora" variant="light" onPress={() => act(resolveDelay(order.id, "sin_demora"))} style={{ flex: 1 }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 14, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 12 },
  h: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  text: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginTop: 6 },
  verdict: { fontFamily: fonts.bodyBold, fontSize: 13, marginTop: 8 },
  demo: { marginTop: 10, backgroundColor: "#efe5c9", borderRadius: 10, padding: 10, borderWidth: 1, borderStyle: "dashed", borderColor: "#b39b4d" },
  demoTitle: { fontFamily: fonts.bodyMedium, fontSize: 12, color: "#4a3f1c" },
});
