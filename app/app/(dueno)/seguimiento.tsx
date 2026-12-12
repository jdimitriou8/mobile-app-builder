import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { OrderStageBar } from "../../components/OrderStageBar";
import { formatDateTime } from "../../lib/format";
import { filterOrders, orderStatusLabel, useOrders } from "../../lib/orders";
import { colors, fonts, MIN_TOUCH } from "../../lib/theme";

// Solo lectura: el dueño mira, no cambia nada (todo avanza solo).
export default function Seguimiento() {
  const { orders } = useOrders();
  const list = filterOrders(orders, "todos");
  return (
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
      <Text style={styles.h1} accessibilityRole="header">Seguimiento de pedidos</Text>
      <Text style={styles.small}>Toca un pedido para ver su historial con horas.</Text>
      {list.length === 0 ? <Text style={styles.small}>Aún no hay pedidos.</Text> : list.map((o) => (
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
