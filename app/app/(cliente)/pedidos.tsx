import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Notice } from "../../components/Notice";
import { statusLabel, useOrders } from "../../lib/orders";
import { colors, fonts } from "../../lib/theme";

export default function Pedidos() {
  const { orders } = useOrders();
  return (
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
      <Text style={styles.h1} accessibilityRole="header">Pedidos</Text>
      {orders.length === 0 ? (
        <Notice emoji="📦" title="Aún no tienes pedidos" text="Cuando hagas uno, lo verás aquí." actionLabel="Ver catálogo" onAction={() => router.replace("/catalogo")} />
      ) : (
        orders.map((o) => (
          <Pressable key={o.id} testID={`order-${o.id}`} accessibilityRole="button" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={({ pressed }) => [styles.card, pressed && { transform: [{ translateY: 2 }] }]}>
            <View style={styles.row}>
              <Text style={styles.id}>Pedido #{o.id}</Text>
              <Text style={[styles.tag, o.payment === "verificado" && styles.ok, o.payment === "rechazado" && styles.bad]}>{statusLabel(o.payment)}</Text>
            </View>
            <Text style={styles.muted}>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</Text>
            <Text style={styles.total}>Total ${o.total}</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 21, color: colors.ink, marginBottom: 10 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 12, marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  id: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  tag: { fontFamily: fonts.bodyBold, fontSize: 12, backgroundColor: "#f3e3b8", paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10, overflow: "hidden", color: colors.ink },
  ok: { backgroundColor: "#d9e8d6", color: "#2f5a35" },
  bad: { backgroundColor: "#f1cfcc", color: colors.redDark },
  muted: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 4 },
  total: { fontFamily: fonts.bodyBold, color: colors.red, marginTop: 4 },
});
