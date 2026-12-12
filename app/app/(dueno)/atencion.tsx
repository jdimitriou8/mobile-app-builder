import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { customerPhone } from "../../lib/contact";
import { formatDateTime } from "../../lib/format";
import { CHANNEL_LABEL, useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { colors, fonts } from "../../lib/theme";

type Section = "pagos" | "preguntas" | "atendidas";
const SECTIONS: Section[] = ["pagos", "preguntas", "atendidas"];

// Solo lo excepcional: lo demás lo resuelve la app sola. Dividido en secciones; lo atendido queda registrado.
export default function Atencion() {
  const { orders } = useOrders();
  const { questions, markHandled } = useQuestions();
  const { seccion } = useLocalSearchParams<{ seccion?: string }>();
  const [section, setSection] = useState<Section>("pagos");
  useEffect(() => {
    if (seccion && SECTIONS.includes(seccion as Section)) setSection(seccion as Section);
  }, [seccion]);

  const rejected = orders.filter((o) => o.payment === "rechazado");
  const pend = questions.filter((q) => q.status === "pendiente");

  // Registro de lo atendido, del más reciente al más antiguo.
  const log: { key: string; at: string; title: string; detail: string; orderId?: number }[] = [
    ...questions.filter((q) => q.status === "atendida").map((q) => ({ key: `q${q.id}`, at: q.handledAt ?? q.at, title: "Pregunta atendida", detail: `${q.customer} (${q.phone}): “${q.text}”` })),
    ...orders.filter((o) => o.payment === "verificado" && o.events.some((e) => e.kind === "pago_rechazado")).map((o) => ({ key: `p${o.id}`, at: o.verifiedAt ?? o.createdAt, title: "Pago corregido por el cliente", detail: `#${o.id} · ${o.customer}: subió un comprobante válido`, orderId: o.id })),
    ...orders.flatMap((o) => (o.notices ?? []).filter((n) => n.kind === "demora").map((n, i) => ({ key: `d${o.id}-${i}`, at: n.at, title: "Bonificación ofrecida por demora", detail: `#${o.id} · ${o.customer}: avisado por ${CHANNEL_LABEL[n.channel]}, 10% de descuento`, orderId: o.id }))),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const label: Record<Section, string> = { pagos: `Pagos rechazados (${rejected.length})`, preguntas: `Preguntas (${pend.length})`, atendidas: `Atendidas (${log.length})` };

  return (
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
      <Text style={styles.h1} accessibilityRole="header">Atención</Text>
      <Text style={styles.small}>Aquí solo aparece lo que la app no pudo resolver sola.</Text>
      <View style={{ height: 10 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12, paddingRight: 8 }}>
        {SECTIONS.map((s) => <Chip key={s} label={label[s]} selected={section === s} onPress={() => setSection(s)} />)}
      </ScrollView>

      {section === "pagos" && (
        rejected.length === 0 ? <Text style={styles.small} testID="no-rejected">Ningún pago rechazado por ahora. 🎉</Text> : rejected.map((o) => (
          <View key={o.id} style={styles.card}>
            <Text style={styles.name}>#{o.id} · {o.customer} · ${o.total}</Text>
            <Text style={styles.phone}>📞 Contactar al cliente: {customerPhone(o.id)}</Text>
            <Text style={styles.small}>{formatDateTime(o.createdAt)} · el monto del comprobante no coincide. La app ya avisó al cliente y puede subir otro comprobante.</Text>
            <Text style={styles.small} testID="notices-count">🔔 Avisos enviados: {(o.notices ?? []).length}{o.notices?.length ? ` (último por ${CHANNEL_LABEL[o.notices[o.notices.length - 1].channel]})` : ""}</Text>
            <Button label="Ver pedido, contacto y avisar" variant="light" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={{ marginTop: 8 }} />
          </View>
        ))
      )}

      {section === "preguntas" && (
        pend.length === 0 ? <Text style={styles.small} testID="no-questions">Ninguna pregunta por responder. Cuando el asistente no sepa, aparecerá aquí con el número de quien la hizo.</Text> : pend.map((q) => (
          <View key={q.id} style={[styles.card, { borderLeftColor: "#e0a93c" }]} testID="question-card">
            <Text style={styles.name}>{q.reason === "pidio_contacto" ? "Pidió hablar con la tienda" : "Pregunta sin respuesta"} · {q.customer}</Text>
            <Text style={styles.q}>“{q.text}”</Text>
            <Text style={styles.phone}>📞 Contactar: {q.phone}</Text>
            <Text style={styles.small}>{formatDateTime(q.at)}</Text>
            <Button testID={`handled-${q.id}`} label="Marcar como atendida" variant="light" onPress={() => markHandled(q.id)} style={{ marginTop: 8 }} />
          </View>
        ))
      )}

      {section === "atendidas" && (
        log.length === 0 ? <Text style={styles.small} testID="no-log">Todavía no hay nada atendido. Aquí quedará el registro de lo que se resolvió.</Text> : log.map((e) => (
          <View key={e.key} style={[styles.card, { borderLeftColor: "#5fa56a" }]} testID="log-item">
            <Text style={styles.name}>✓ {e.title}</Text>
            <Text style={styles.q}>{e.detail}</Text>
            <Text style={styles.small}>{formatDateTime(e.at)}</Text>
            {e.orderId && <Button label="Ver pedido" variant="light" onPress={() => router.push({ pathname: "/pedido", params: { id: String(e.orderId) } })} style={{ marginTop: 8 }} />}
          </View>
        ))
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 12, marginTop: 8, borderWidth: 1, borderColor: colors.line, borderLeftWidth: 5, borderLeftColor: "#d0605a" },
  phone: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink, marginTop: 6 },
  q: { fontFamily: fonts.body, fontSize: 14, color: colors.ink, marginTop: 4 },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
});
