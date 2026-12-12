import { StyleSheet, Text, View } from "react-native";
import { SHOP_PHONE, customerPhone } from "../lib/contact";
import { formatDateTime } from "../lib/format";
import { CHANNEL_LABEL, Channel, Order, useOrders } from "../lib/orders";
import { SHIPPING } from "../lib/shipping";
import { colors, fonts } from "../lib/theme";
import { Button } from "./Button";

// Avisos y contacto de un pedido. Todo SIMULADO: no se envía nada real y los números son de ejemplo.
export function NoticePanel({ order, owner }: { order: Order; owner: boolean }) {
  const { notifyCustomer } = useOrders();
  // Los avisos de pago rechazado solo se muestran mientras el pago siga rechazado.
  const notices = (order.notices ?? []).filter((n) => n.kind === "demora" || order.payment === "rechazado");
  const ship = SHIPPING[order.shippingMethod];
  const shipping = order.payment === "verificado"; // en curso o entregado: ya hay envío
  const send = (c: Channel) => notifyCustomer(order.id, c);
  return (
    <View style={styles.box} testID="notice-panel">
      <Text style={styles.h}>Contactos</Text>
      <Text style={styles.phone} testID="contact-phone">📞 {owner ? `Cliente (${order.customer}): ${customerPhone(order.id)}` : `SUPPLEFIT: ${SHOP_PHONE}`}</Text>
      {owner && <Text style={styles.phone} testID="contact-owner">📞 Dueño (tú): {SHOP_PHONE}</Text>}
      {shipping && <Text style={styles.phone} testID="contact-servientrega">🚚 {ship.contactLabel}: {ship.phone}</Text>}
      <Text style={styles.small}>Números de ejemplo (prototipo).</Text>

      {notices.length > 0 && (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.h}>{owner ? "Avisos enviados al cliente" : "Avisos que recibiste"}</Text>
          {notices.map((n, i) => (
            <Text key={i} style={styles.item} testID="notice-item">🔔 {formatDateTime(n.at)} · por {CHANNEL_LABEL[n.channel]}{n.auto ? " (automático)" : " (enviado por la tienda)"}: {n.kind === "demora" ? "tu pedido se demora más de lo estimado. Como disculpa te damos un 10% de descuento en tu próxima compra (ejemplo)." : "tu pago fue rechazado, sube un comprobante nuevo."}</Text>
          ))}
        </View>
      )}

      {owner && order.payment === "verificado" && !order.deliveredAt && (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.small}>Si este pedido se demora más de {ship.estimate}, avisa al cliente y ofrécele una bonificación:</Text>
          <Button testID="notify-demora" label="Avisar demora y ofrecer 10% de descuento" variant="light" onPress={() => notifyCustomer(order.id, "whatsapp", "demora")} style={{ marginTop: 8 }} />
        </View>
      )}
      {owner && order.payment === "rechazado" && (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.small}>La app ya avisó sola al cliente. Si quieres, puedes insistir por otro canal:</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Button testID="notify-whatsapp" label="Avisar por WhatsApp" variant="light" onPress={() => send("whatsapp")} style={{ flex: 1 }} />
            <Button testID="notify-correo" label="Avisar por correo" variant="light" onPress={() => send("correo")} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  box: { marginTop: 14, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 12 },
  h: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  phone: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink, marginTop: 6 },
  small: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  item: { fontFamily: fonts.body, fontSize: 13, color: colors.ink, marginTop: 6, backgroundColor: "#f6e3e0", padding: 8, borderRadius: 8 },
});
