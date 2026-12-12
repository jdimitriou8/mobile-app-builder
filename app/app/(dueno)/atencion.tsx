import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { customerPhone } from "../../lib/contact";
import { formatDateTime } from "../../lib/format";
import { CHANNEL_LABEL, useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { colors, fonts } from "../../lib/theme";

// Solo lo excepcional: lo demás lo resuelve la app sola.
export default function Atencion() {
  const { orders } = useOrders();
  const { questions, markHandled } = useQuestions();
  const pend = questions.filter((q) => q.status === "pendiente");
  const done = questions.filter((q) => q.status === "atendida");
  const rejected = orders.filter((o) => o.payment === "rechazado");
  return (
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
      <Text style={styles.h1} accessibilityRole="header">Atención</Text>
      <Text style={styles.small}>Aquí solo aparece lo que la app no pudo resolver sola.</Text>
      <Text style={styles.h2}>Pagos rechazados</Text>
      {rejected.length === 0 ? <Text style={styles.small} testID="no-rejected">Ninguno por ahora. 🎉</Text> : rejected.map((o) => (
        <View key={o.id} style={styles.card}>
          <Text style={styles.name}>#{o.id} · {o.customer} · ${o.total}</Text>
          <Text style={styles.phone}>📞 Contactar al cliente: {customerPhone(o.id)}</Text>
          <Text style={styles.small}>{formatDateTime(o.createdAt)} · el monto del comprobante no coincide. La app ya avisó al cliente y puede subir otro comprobante.</Text>
          <Text style={styles.small} testID="notices-count">🔔 Avisos enviados: {(o.notices ?? []).length}{o.notices?.length ? ` (último por ${CHANNEL_LABEL[o.notices[o.notices.length - 1].channel]})` : ""}</Text>
          <Button label="Ver pedido, contacto y avisar" variant="light" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={{ marginTop: 8 }} />
        </View>
      ))}
      <Text style={styles.h2}>Preguntas que el asistente no pudo responder</Text>
      {pend.length === 0 ? <Text style={styles.small} testID="no-questions">Ninguna por ahora. Cuando el asistente no sepa responder, la pregunta aparecerá aquí con el número de quien la hizo.</Text> : pend.map((q) => (
        <View key={q.id} style={[styles.card, { borderLeftColor: "#e0a93c" }]} testID="question-card">
          <Text style={styles.name}>{q.reason === "pidio_contacto" ? "Pidió hablar con la tienda" : "Pregunta sin respuesta"} · {q.customer}</Text>
          <Text style={styles.q}>“{q.text}”</Text>
          <Text style={styles.phone}>📞 Contactar: {q.phone}</Text>
          <Text style={styles.small}>{formatDateTime(q.at)}</Text>
          <Button testID={`handled-${q.id}`} label="Marcar como atendida" variant="light" onPress={() => markHandled(q.id)} style={{ marginTop: 8 }} />
        </View>
      ))}
      {done.length > 0 && <Text style={styles.small}>Atendidas: {done.length}</Text>}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  h2: { fontFamily: fonts.title, fontSize: 16, color: colors.ink, marginTop: 18, marginBottom: 6 },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 12, marginTop: 8, borderWidth: 1, borderColor: colors.line, borderLeftWidth: 5, borderLeftColor: "#d0605a" },
  phone: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink, marginTop: 6 },
  q: { fontFamily: fonts.body, fontSize: 14, color: colors.ink, marginTop: 4 },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
});
