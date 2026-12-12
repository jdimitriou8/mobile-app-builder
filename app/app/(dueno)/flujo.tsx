import { ScrollView, StyleSheet, Text, View } from "react-native";
import { formatEventTime } from "../../lib/format";
import { countOrders, useOrders } from "../../lib/orders";
import { STAGES, stageIndex } from "../../lib/tracking";
import { colors, fonts } from "../../lib/theme";

const LABEL: Record<string, string> = { recibido: "recibido", pago_verificado: "pago verificado automáticamente", pago_rechazado: "pago rechazado (cliente avisado)", preparando: "en preparación", enviado: "enviado con guía automática", en_camino: "en camino", entregado: "entregado" };

export default function Flujo() {
  const { orders } = useOrders();
  const c = countOrders(orders);
  const verified = orders.filter((o) => o.payment === "verificado");
  const funnel = STAGES.map((s, i) => ({ s, n: verified.filter((o) => stageIndex(o.events) === i).length }));
  const feed = orders.flatMap((o) => o.events.map((e) => ({ o, e }))).sort((a, b) => b.e.at.localeCompare(a.e.at)).slice(0, 8);
  return (
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
      <Text style={styles.h1} accessibilityRole="header">Así va tu negocio</Text>
      <Text style={styles.small}>Todo es automático: tú solo supervisas. Datos de ejemplo.</Text>
      <View style={styles.kpis}>
        {[["Pedidos", c.todos], ["En curso", c.en_curso], ["Entregados", c.entregados], ["Rechazados", c.rechazados]].map(([l, n]) => (
          <View key={l as string} style={styles.kpi}><Text style={styles.kn} testID={`kpi-${l}`}>{n}</Text><Text style={styles.kl}>{l}</Text></View>
        ))}
      </View>
      <Text style={styles.h2}>Dónde está cada pedido pagado</Text>
      {funnel.map(({ s, n }) => (
        <View key={s.kind} style={styles.frow}>
          <Text style={styles.flabel}>{s.short}</Text>
          <View style={styles.track}><View style={[styles.fill, { width: `${verified.length ? (n / verified.length) * 100 : 0}%` }]} /></View>
          <Text style={styles.fn}>{n}</Text>
        </View>
      ))}
      <Text style={styles.h2}>Lo último que pasó (automático)</Text>
      {feed.length === 0 ? <Text style={styles.small}>Todavía no hay movimiento.</Text> : feed.map(({ o, e }, i) => (
        <View key={`${o.id}-${e.kind}-${i}`} style={styles.ev}>
          <Text style={styles.evTime}>{formatEventTime(e.at, new Date().toISOString())}</Text>
          <Text style={styles.evText}>#{o.id} · {o.customer}: {LABEL[e.kind]}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  h2: { fontFamily: fonts.title, fontSize: 16, color: colors.ink, marginTop: 18, marginBottom: 8 },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 4 },
  kpis: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  kpi: { flexGrow: 1, flexBasis: "45%", backgroundColor: "#fff", borderRadius: 14, padding: 12, borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark },
  kn: { fontFamily: fonts.title, fontSize: 28, color: colors.red },
  kl: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.muted },
  frow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  flabel: { width: 110, fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.ink },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: "#e0d8c8", overflow: "hidden" },
  fill: { height: 10, backgroundColor: colors.red },
  fn: { width: 24, textAlign: "right", fontFamily: fonts.bodyBold, fontSize: 12 },
  ev: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  evTime: { width: 62, fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.muted },
  evText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.ink },
});
