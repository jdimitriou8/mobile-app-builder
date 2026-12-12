import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SyncNotice } from "../../components/SyncNotice";
import { Button } from "../../components/Button";
import { OrderFilters } from "../../components/OrderFilters";
import { OrderStageBar } from "../../components/OrderStageBar";
import { formatDateTime } from "../../lib/format";
import { filterOrders, OrderFilter, orderStatusLabel, useOrders } from "../../lib/orders";
import { colors, fonts, MIN_TOUCH } from "../../lib/theme";
import { SIDE, useBarSpace } from "../../lib/layout";

const VALID: OrderFilter[] = ["en_curso", "entregados", "rechazados", "todos"];

// Solo lectura: el dueño mira, no cambia nada (todo avanza solo). Se puede abrir con ?filtro=rechazados.
export default function Seguimiento() {
  const barSpace = useBarSpace();
  const { orders, seedShop, cloud, syncError, refresh } = useOrders();
  const { filtro } = useLocalSearchParams<{ filtro?: string }>();
  const [filter, setFilter] = useState<OrderFilter>("en_curso");
  useEffect(() => {
    if (filtro && VALID.includes(filtro as OrderFilter)) setFilter(filtro as OrderFilter);
  }, [filtro]);
  const list = filterOrders(orders, filter);
  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
      <Text style={styles.h1} accessibilityRole="header">Seguimiento de pedidos</Text>
      <Text style={styles.small}>Toca un pedido para ver su historial con horas.</Text>
      <SyncNotice error={syncError} onRetry={refresh} />
      <View style={{ height: 10 }} />
      <OrderFilters orders={orders} value={filter} onChange={setFilter} />
      {list.length === 0 ? (
        <View testID="owner-empty">
          <Text style={styles.small}>No hay pedidos en esta sección.</Text>
          {orders.length === 0 && !cloud && <Button testID="seed-shop" label="Cargar pedidos de ejemplo" variant="light" onPress={seedShop} style={{ marginTop: 10 }} />}
        </View>
      ) : list.map((o) => (
        <Pressable key={o.id} testID={`own-order-${o.id}`} accessibilityRole="button" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={({ pressed }) => [styles.card, pressed && { transform: [{ translateY: 2 }] }]}>
          <View style={{ flexDirection: "row" }}>
            <Text style={styles.name}>#{o.id} · {o.customer}</Text>
            <Text style={styles.total}>${o.total}</Text>
          </View>
          <Text style={styles.status}>{orderStatusLabel(o)}</Text>
          <Text style={styles.small}>{formatDateTime(o.createdAt)}</Text>
          <OrderStageBar order={o} />
        </Pressable>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 4 },
  card: { minHeight: MIN_TOUCH, backgroundColor: "#fff", borderRadius: 14, padding: 12, marginTop: 10, borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark },
  name: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  total: { fontFamily: fonts.bodyBold, color: colors.red },
  status: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink, marginTop: 2 },
});
