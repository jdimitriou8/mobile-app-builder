import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SyncNotice } from "../../components/SyncNotice";
import { Button } from "../../components/Button";
import { formatEventTime } from "../../lib/format";
import { countOrders, useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { SHIPPING, SHIPPING_METHODS } from "../../lib/shipping";
import { STAGES, stageIndex } from "../../lib/tracking";
import { colors, fonts } from "../../lib/theme";
import { SIDE, useBarSpace } from "../../lib/layout";

const LABEL: Record<string, string> = { recibido: "recibido", pago_verificado: "pago verificado automáticamente", pago_rechazado: "pago rechazado (cliente avisado)", preparando: "en preparación", enviado: "enviado con guía automática", en_camino: "en camino", entregado: "entregado" };

export default function Flujo() {
  const barSpace = useBarSpace();
  const { orders, seedShop, cloud, syncError, refresh } = useOrders();
  const { questions } = useQuestions();
  const pendingQ = questions.filter((q) => q.status === "pendiente").length;
  const c = countOrders(orders);
  const verified = orders.filter((o) => o.payment === "verificado");
  const funnel = STAGES.map((s, i) => ({ s, n: verified.filter((o) => stageIndex(o.events) === i).length }));
  const pendingD = orders.filter((o) => o.delayReport && !o.delayReport.resolution).length;
  const sales = verified.reduce((n, o) => n + o.total, 0);
  const avg = verified.length ? sales / verified.length : 0;
  const rejRate = c.todos ? Math.round((c.rechazados / c.todos) * 100) : 0;
  const units: Record<string, { name: string; qty: number }> = {};
  verified.forEach((o) => o.items.forEach((i) => { units[i.productId] = { name: i.name, qty: (units[i.productId]?.qty ?? 0) + i.qty }; }));
  const top = Object.values(units).sort((a, b) => b.qty - a.qty).slice(0, 3);
  const byShip = SHIPPING_METHODS.map((m) => ({ m, n: orders.filter((o) => o.shippingMethod === m).length }));
  const feed = orders.flatMap((o) => o.events.map((e) => ({ o, e }))).sort((a, b) => b.e.at.localeCompare(a.e.at)).slice(0, 8);
  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
      <Text style={styles.h1} accessibilityRole="header">Así va tu negocio</Text>
      <SyncNotice error={syncError} onRetry={refresh} />
      <Text style={styles.small}>Todo es automático: tú solo supervisas. Toca un cuadro para ver esos pedidos.</Text>
      {orders.length === 0 && (
        <View style={styles.empty} testID="flow-empty">
          {cloud ? <Text style={styles.small}>Aún no hay pedidos de clientes.</Text> : <><Text style={styles.small}>Aún no hay pedidos. Haz un pedido como cliente (arriba: "Ver como cliente") o carga pedidos de ejemplo.</Text>
          <Button testID="seed-shop" label="Cargar pedidos de ejemplo" variant="light" onPress={seedShop} style={{ marginTop: 8 }} /></>}
        </View>
      )}
      <View style={styles.kpis}>
        {([["Pedidos", c.todos, "todos"], ["En curso", c.en_curso, "en_curso"], ["Entregados", c.entregados, "entregados"], ["Rechazados", c.rechazados, "rechazados"]] as [string, number, string][]).map(([l, n, f]) => (
          <Pressable key={l} testID={`kpi-${l}`} accessibilityRole="button" accessibilityLabel={`Ver pedidos: ${l}`} onPress={() => router.navigate({ pathname: "/seguimiento", params: { filtro: f } })} style={({ pressed }) => [styles.kpi, f === "rechazados" && n > 0 && { borderColor: "#d0605a" }, pressed && { transform: [{ translateY: 2 }] }]}>
            <Text style={styles.kn}>{n}</Text><Text style={styles.kl}>{l} ›</Text>
          </Pressable>
        ))}
      </View>
      <Pressable testID="kpi-Preguntas" accessibilityRole="button" onPress={() => router.navigate({ pathname: "/atencion", params: { seccion: "preguntas" } })} style={({ pressed }) => [styles.kpi, { marginTop: 8, flexGrow: 0, flexBasis: "auto" }, pendingQ > 0 && { borderColor: "#e0a93c" }, pressed && { transform: [{ translateY: 2 }] }]}>
        <Text style={styles.kn}>{pendingQ}</Text><Text style={styles.kl}>Preguntas por responder ›</Text>
      </Pressable>
      <Pressable testID="kpi-Demoras" accessibilityRole="button" onPress={() => router.navigate({ pathname: "/atencion", params: { seccion: "demoras" } })} style={({ pressed }) => [styles.kpi, { marginTop: 8, flexGrow: 0, flexBasis: "auto" }, pendingD > 0 && { borderColor: "#e0a93c" }, pressed && { transform: [{ translateY: 2 }] }]}>
        <Text style={styles.kn}>{pendingD}</Text><Text style={styles.kl}>Demoras reportadas por clientes ›</Text>
      </Pressable>

      <Text style={styles.h2}>Estadísticas</Text>
      <View style={styles.kpis}>
        <View style={styles.stat}><Text style={styles.sn} testID="stat-sales">${sales}</Text><Text style={styles.kl}>Ventas con pago verificado</Text></View>
        <View style={styles.stat}><Text style={styles.sn} testID="stat-avg">${avg.toFixed(2)}</Text><Text style={styles.kl}>Compra promedio</Text></View>
        <View style={styles.stat}><Text style={styles.sn} testID="stat-rej">{rejRate}%</Text><Text style={styles.kl}>Pedidos con pago rechazado</Text></View>
        <View style={styles.stat}><Text style={styles.sn}>{byShip.map((b) => `${b.n}`).join(" / ")}</Text><Text style={styles.kl}>{SHIPPING_METHODS.map((m) => SHIPPING[m].label).join(" / ")}</Text></View>
      </View>
      <Text style={styles.h3}>Más vendidos</Text>
      {top.length === 0 ? <Text style={styles.small}>Aún no hay ventas.</Text> : top.map((t) => <Text key={t.name} style={styles.evText}>• {t.name}: {t.qty} u.</Text>)}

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
  empty: { marginTop: 12, backgroundColor: "#efe5c9", borderRadius: 10, padding: 10, borderWidth: 1, borderStyle: "dashed", borderColor: "#b39b4d" },
  stat: { flexGrow: 1, flexBasis: "45%", backgroundColor: "#fff", borderRadius: 14, padding: 12, borderWidth: 1, borderColor: colors.line },
  sn: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  h3: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink, marginTop: 12, marginBottom: 4 },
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
