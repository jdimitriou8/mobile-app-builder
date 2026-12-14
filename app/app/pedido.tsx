import { DelayPanel } from "../components/DelayPanel";
import { orderEstimate } from "../lib/delay";
import { formatWindow } from "../lib/format";
import { NoticePanel } from "../components/NoticePanel";
import { OrderTimeline } from "../components/OrderTimeline";
import { SatelliteMap } from "../components/SatelliteMap";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Notice } from "../components/Notice";
import { formatDateTime } from "../lib/format";
import { DELAY_PROMISE, SHIPPING } from "../lib/shipping";
import { stageIndex } from "../lib/tracking";
import { DemoOutcome, orderStatusLabel, useOrders } from "../lib/orders";
import { useSession } from "../lib/session";
import { ProductImage } from "../components/ProductImage";
import { colors, fonts } from "../lib/theme";
import { SIDE, useBarSpace } from "../lib/layout";

const stageIdx = (o: { events: Parameters<typeof stageIndex>[0] }) => stageIndex(o.events);

export default function Pedido() {
  const barSpace = useBarSpace();
  const { session, loading } = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, retryPayment, now } = useOrders();
  const [receipt, setReceipt] = useState(false);
  const [outcome, setOutcome] = useState<DemoOutcome>("valido");
  const [error, setError] = useState("");
  if (loading) return null;
  if (!session) return <Redirect href="/" />;
  const order = orders.find((o) => String(o.id) === String(id));

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
        <BackBar label={session.role === "dueno" ? "← Seguimiento" : "← Mis pedidos"} fallback={session.role === "dueno" ? "/seguimiento" : "/pedidos"} />
        {!order ? (
          <Notice emoji="🔎" title="No encontramos este pedido" actionLabel="Ir a mis pedidos" onAction={() => router.dismissTo(session.role === "dueno" ? "/seguimiento" : "/pedidos")} />
        ) : (
          <>
            <Text style={styles.h1} accessibilityRole="header" testID="order-title">Pedido #{order.id}{!order.mine ? ` · ${order.customer}` : ""}</Text>
            <View style={[styles.status, order.payment === "verificado" && styles.ok, order.payment === "rechazado" && styles.bad]} accessibilityRole="alert">
              <Text style={styles.statusText} testID="order-status">{orderStatusLabel(order)}</Text>
              <Text style={styles.small}>Pedido hecho el {formatDateTime(order.createdAt)}</Text>
              <Text style={styles.small} testID="order-shipping">Envío: {SHIPPING[order.shippingMethod].label} · {SHIPPING[order.shippingMethod].estimate}</Text>
              {!order.deliveredAt && order.payment !== "rechazado" && <Text style={styles.small} testID="order-estimate">Entrega estimada: {formatWindow(orderEstimate(order).from, orderEstimate(order).to)}</Text>}
              {order.deliveredAt && order.payment !== "rechazado" && <Text style={styles.small}>Entregado el {formatDateTime(order.deliveredAt)}.</Text>}
              {order.payment === "pendiente" && <Text style={styles.small}>Estamos revisando tu comprobante automáticamente.</Text>}
              {order.payment === "verificado" && !order.deliveredAt && <Text style={styles.small}>Tu pedido avanza solo: no tienes que hacer nada.</Text>}
              {order.payment === "rechazado" && <Text style={styles.small}>El monto del comprobante no coincide con el total. Sube un comprobante nuevo.</Text>}
            </View>
            {order.payment !== "pendiente" && (
              <>
                <Text style={styles.h2}>Seguimiento</Text>
                <OrderTimeline order={order} />
              </>
            )}
            {order.payment === "verificado" && stageIdx(order) >= 3 && (
              <>
                <Text style={styles.h2}>{order.deliveredAt ? "Destino de la entrega" : "Por dónde va tu pedido"}</Text>
                <SatelliteMap orders={[order]} nowMs={now} onlyId={order.id} />
              </>
            )}
            {order.payment === "rechazado" && order.mine && session.role === "cliente" && (
              <View style={styles.retry}>
                <Text style={styles.h2}>Sube un comprobante nuevo</Text>
                <Text style={styles.small}>Transfiere ${order.total} y adjunta el comprobante. Se verificará otra vez.</Text>
                <Button testID="attach-retry" label={receipt ? "✓ comprobante_nuevo.jpg adjuntado" : "Adjuntar comprobante nuevo (simulado)"} variant="light" onPress={() => { setReceipt((r) => !r); setError(""); }} style={{ marginTop: 10 }} />
                <View style={styles.demo}>
                  <Text style={styles.demoTitle}>Solo para el prototipo (el pago es simulado): resultado de la verificación</Text>
                  <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                    <Chip label="Comprobante válido" selected={outcome === "valido"} onPress={() => setOutcome("valido")} />
                    <Chip label="Monto no coincide" selected={outcome === "monto_distinto"} onPress={() => setOutcome("monto_distinto")} />
                  </View>
                </View>
                {error ? <Text style={styles.error} accessibilityRole="alert" testID="retry-error">{error}</Text> : null}
                <Button testID="retry" label="Enviar comprobante" onPress={() => { if (!receipt) { setError("Adjunta el comprobante nuevo para enviarlo."); return; } retryPayment(order.id, outcome).then(() => { setReceipt(false); setOutcome("valido"); setError(""); }).catch(() => setError("No pudimos enviar el comprobante. Vuelve a intentar.")); }} />
              </View>
            )}

            <Text style={[styles.small, { marginTop: 10 }]}>🎁 {DELAY_PROMISE}</Text>
            <DelayPanel order={order} owner={session.role === "dueno"} />
            <NoticePanel order={order} owner={session.role === "dueno"} />

            <Text style={styles.h2}>Productos</Text>
            {order.items.map((i) => (
              <View key={i.productId} style={styles.row}>
                <ProductImage id={i.productId} emoji={i.emoji} size={44} radius={8} emojiSize={22} />
                <Text style={{ flex: 1, fontFamily: fonts.body }}>{i.name} × {i.qty}</Text>
                <Text style={{ fontFamily: fonts.bodyBold }}>${i.unitPrice * i.qty}</Text>
              </View>
            ))}
            <View style={styles.line} />
            <View style={styles.row}><Text style={{ flex: 1, fontFamily: fonts.body }}>Envío · {SHIPPING[order.shippingMethod].label}</Text><Text>${order.shipping}</Text></View>
            <View style={styles.row}><Text style={{ flex: 1, fontFamily: fonts.bodyBold }}>Total</Text><Text style={{ fontFamily: fonts.bodyBold, color: colors.red }}>${order.total}</Text></View>
            {order.mine && session.role === "cliente" && <Button label="Seguir comprando" variant="light" onPress={() => router.dismissTo("/catalogo")} style={{ marginTop: 18 }} />}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  h2: { fontFamily: fonts.title, fontSize: 16, color: colors.ink, marginTop: 16, marginBottom: 6 },
  status: { backgroundColor: "#f3e3b8", borderRadius: 12, padding: 12, marginTop: 10 },
  ok: { backgroundColor: "#d9e8d6" },
  bad: { backgroundColor: "#f1cfcc" },
  statusText: { fontFamily: fonts.title, fontSize: 16, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginTop: 4 },
  retry: { marginTop: 12, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 12 },
  demo: { marginTop: 12, backgroundColor: "#efe5c9", borderRadius: 10, padding: 10, borderWidth: 1, borderStyle: "dashed", borderColor: "#b39b4d" },
  demoTitle: { fontFamily: fonts.bodyMedium, fontSize: 12, color: "#4a3f1c" },
  error: { fontFamily: fonts.bodyMedium, color: colors.redDark, backgroundColor: "#f6e3e0", padding: 10, borderRadius: 10, marginTop: 8 },
  row: { flexDirection: "row", paddingVertical: 4 },
  line: { height: 1, backgroundColor: colors.line, marginVertical: 6 },
});
