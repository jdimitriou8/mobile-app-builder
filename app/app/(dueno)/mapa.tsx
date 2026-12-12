import { ScrollView, StyleSheet, Text } from "react-native";
import { SatelliteMap } from "../../components/SatelliteMap";
import { useOrders } from "../../lib/orders";
import { colors, fonts } from "../../lib/theme";
import { SIDE, useBarSpace } from "../../lib/layout";

export default function Mapa() {
  const barSpace = useBarSpace();
  const { orders, now } = useOrders();
  const active = orders.filter((o) => o.payment !== "pendiente");
  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
      <Text style={styles.h1} accessibilityRole="header">Mapa de pedidos</Text>
      <Text style={styles.small}>Cada punto es un pedido; el camión muestra los que van en camino.</Text>
      <SatelliteMap orders={active} nowMs={now} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 12 },
});
