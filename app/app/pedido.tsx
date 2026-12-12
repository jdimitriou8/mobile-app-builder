import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { Notice } from "../components/Notice";
import { statusLabel, useOrders } from "../lib/orders";
import { useSession } from "../lib/session";
import { colors, fonts } from "../lib/theme";

export default function Pedido() {
  const { session, loading } = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, retryPayment } = useOrders();
  if (loading) return null;
  if (!session) return <Redirect href="/" />;
  const order = orders.find((o) => String(o.id) === String(id));

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
        <BackBar label="← Mis pedidos" fallback="/pedidos" />
        {!order ? (
          <Notice emoji="🔎" title="No encontramos este pedido" actionLabel="Ir a mis pedidos" onAction={() => router.dismissTo("/pedidos")} />
        ) : (
          <>
            <Text style={styles.h1} accessibilityRole="header" testID="order-title">Pedido #{order.id}</Text>
            <View style={[styles.status, order.payment === "verificado" && styles.ok, order.payment === "rechazado" && styles.bad]} accessibilityRole="alert">
              <Text style={styles.statusText} testID="order-status">{statusLabel(order.payment)}</Text>
              {order.payment === "pendiente" && <Text style={styles.small}>Estamos revisando tu comprobante automáticamente.</Text>}
              {order.payment === "verificado" && <Text style={styles.small}>Tu pedido está confirmado. Pronto verás aquí su seguimiento.</Text>}
              {order.payment === "rechazado" && <Text style={styles.small}>El monto del comprobante no coincide con el total. Sube un comprobante nuevo.</Text>}
            </View>
            {order.payment === "rechazado" && <Button testID="retry" label="Subir comprobante nuevo (simulado)" onPress={() => retryPayment(order.id)} />}

            <Text style={styles.h2}>Productos</Text>
            {order.items.map((i) => (
              <View key={i.productId} style={styles.row}>
                <Text style={{ flex: 1, fontFamily: fonts.body }}>{i.emoji} {i.name} × {i.qty}</Text>
                <Text style={{ fontFamily: fonts.bodyBold }}>${i.unitPrice * i.qty}</Text>
              </View>
            ))}
            <View style={styles.line} />
            <View style={styles.row}><Text style={{ flex: 1, fontFamily: fonts.body }}>Envío (ejemplo)</Text><Text>${order.shipping}</Text></View>
            <View style={styles.row}><Text style={{ flex: 1, fontFamily: fonts.bodyBold }}>Total</Text><Text style={{ fontFamily: fonts.bodyBold, color: colors.red }}>${order.total}</Text></View>
            <Button label="Seguir comprando" variant="light" onPress={() => router.dismissTo("/catalogo")} style={{ marginTop: 18 }} />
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
  row: { flexDirection: "row", paddingVertical: 4 },
  line: { height: 1, backgroundColor: colors.line, marginVertical: 6 },
});
