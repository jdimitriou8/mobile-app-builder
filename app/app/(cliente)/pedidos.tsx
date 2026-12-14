import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SyncNotice } from "../../components/SyncNotice";
import { Button } from "../../components/Button";
import { OrderFilters } from "../../components/OrderFilters";
import { Notice } from "../../components/Notice";
import { formatDateTime } from "../../lib/format";
import { filterOrders, OrderFilter, orderStatusLabel, useOrders } from "../../lib/orders";
import { ProductImage } from "../../components/ProductImage";
import { colors, fonts } from "../../lib/theme";
import { SIDE, useBarSpace } from "../../lib/layout";

const FILTERS: { key: OrderFilter; label: string; empty: string }[] = [
  { key: "en_curso", label: "En curso", empty: "No tienes pedidos en curso." },
  { key: "entregados", label: "Entregados", empty: "Aún no tienes pedidos entregados." },
  { key: "rechazados", label: "Rechazados", empty: "No tienes pedidos rechazados." },
  { key: "todos", label: "Todos", empty: "Aún no tienes pedidos." },
];

export default function Pedidos() {
  const barSpace = useBarSpace();
  const { orders: all, addSampleHistory, cloud, syncError, refresh } = useOrders();
  const orders = all.filter((o) => o.mine);
  // El historial de ejemplo solo se ofrece al abrir /pedidos?demo=1 (para el dueño del proyecto, no para quien prueba).
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const [filter, setFilter] = useState<OrderFilter>("en_curso");
  const visible = filterOrders(orders, filter);
  const current = FILTERS.find((f) => f.key === filter)!;

  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
      <Text style={styles.h1} accessibilityRole="header">Pedidos</Text>
      <SyncNotice error={syncError} onRetry={refresh} />
      <OrderFilters orders={orders} value={filter} onChange={setFilter} />

      {visible.length === 0 ? (
        <Notice emoji="📦" title={current.empty} text={filter === "en_curso" || filter === "todos" ? "Cuando hagas un pedido, lo verás aquí." : undefined} actionLabel={filter === "en_curso" || filter === "todos" ? "Ver catálogo" : undefined} onAction={() => router.replace("/catalogo")} />
      ) : (
        visible.map((o) => (
          <Pressable key={o.id} testID={`order-${o.id}`} accessibilityRole="button" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={({ pressed }) => [styles.card, pressed && { transform: [{ translateY: 2 }] }]}>
            <View style={styles.row}>
              <Text style={styles.id}>Pedido #{o.id}</Text>
              <Text style={[styles.tag, orderStatusLabel(o) === "Entregado" && styles.done, o.payment === "verificado" && !o.deliveredAt && styles.ok, o.payment === "rechazado" && styles.bad]}>{orderStatusLabel(o)}</Text>
            </View>
            <Text style={styles.date}>Pedido hecho el {formatDateTime(o.createdAt)}</Text>
            <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>{o.items.slice(0, 4).map((i) => <ProductImage key={i.productId} id={i.productId} emoji={i.emoji} size={40} radius={8} emojiSize={20} />)}</View>
            <Text style={styles.muted}>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</Text>
            <Text style={styles.total}>Total ${o.total}</Text>
          </Pressable>
        ))
      )}

      {demo === "1" && !cloud && (
      <View style={styles.demo}>
        <Text style={styles.demoTitle}>Solo para la demo</Text>
        <Text style={styles.demoText}>Agrega pedidos de ejemplo de meses anteriores para ver cómo se ve la lista con historial largo.</Text>
        <Button testID="sample-history" label="Cargar historial de ejemplo" variant="light" onPress={addSampleHistory} style={{ marginTop: 8 }} />
      </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 21, color: colors.ink, marginBottom: 10 },
  chips: { gap: 8, paddingBottom: 12, paddingRight: 8 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 12, marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  id: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  tag: { fontFamily: fonts.bodyBold, fontSize: 12, backgroundColor: "#f3e3b8", paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10, overflow: "hidden", color: colors.ink },
  ok: { backgroundColor: "#d6dfee", color: "#2b3f66" },
  done: { backgroundColor: "#d9e8d6", color: "#2f5a35" },
  bad: { backgroundColor: "#f1cfcc", color: colors.redDark },
  date: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  muted: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginTop: 4 },
  total: { fontFamily: fonts.bodyBold, color: colors.red, marginTop: 4 },
  demo: { marginTop: 18, backgroundColor: "#efe5c9", borderRadius: 10, padding: 10, borderWidth: 1, borderStyle: "dashed", borderColor: "#b39b4d" },
  demoTitle: { fontFamily: fonts.bodyBold, fontSize: 12, color: "#4a3f1c" },
  demoText: { fontFamily: fonts.body, fontSize: 12, color: "#4a3f1c", marginTop: 2 },
});
