import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { delayVerdict, orderEstimate } from "../../lib/delay";
import { formatWindow } from "../../lib/format";
import { contactPhone } from "../../lib/contact";
import { formatDateTime } from "../../lib/format";
import { CHANNEL_LABEL, useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { colors, fonts } from "../../lib/theme";
import { SIDE, useBarSpace } from "../../lib/layout";

type Section = "pagos" | "preguntas" | "demoras" | "atendidas";
const SECTIONS: Section[] = ["pagos", "preguntas", "demoras", "atendidas"];

// Solo lo excepcional: lo demás lo resuelve la app sola. Dividido en secciones; lo atendido queda registrado.
export default function Atencion() {
  const barSpace = useBarSpace();
  const { orders } = useOrders();
  const { questions, markHandled, answerQuestion } = useQuestions();
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  // Antes los errores se tragaban en silencio; ahora se muestran con el mensaje real.
  const run = async (id: number, fn: () => Promise<void>) => {
    setBusy(id);
    setErrors((e) => ({ ...e, [id]: "" }));
    try {
      await fn();
    } catch (err) {
      setErrors((e) => ({ ...e, [id]: err instanceof Error ? err.message : "No se pudo guardar." }));
    } finally {
      setBusy(null);
    }
  };
  const { seccion } = useLocalSearchParams<{ seccion?: string }>();
  const [section, setSection] = useState<Section>("pagos");
  useEffect(() => {
    if (seccion && SECTIONS.includes(seccion as Section)) setSection(seccion as Section);
  }, [seccion]);

  const rejected = orders.filter((o) => o.payment === "rechazado");
  const delays = orders.filter((o) => o.delayReport && !o.delayReport.resolution);
  const pend = questions.filter((q) => q.status === "pendiente");

  // Registro de lo atendido, del más reciente al más antiguo.
  const log: { key: string; at: string; title: string; detail: string; orderId?: number }[] = [
    ...questions.filter((q) => q.status === "atendida").map((q) => ({ key: `q${q.id}`, at: q.handledAt ?? q.at, title: "Pregunta atendida", detail: `${q.customer} (${q.phone}): “${q.text}”${q.answer ? `\nTu respuesta: ${q.answer}` : ""}` })),
    ...orders.filter((o) => o.payment === "verificado" && o.events.some((e) => e.kind === "pago_rechazado")).map((o) => ({ key: `p${o.id}`, at: o.verifiedAt ?? o.createdAt, title: "Pago corregido por el cliente", detail: `#${o.id} · ${o.customer}: subió un comprobante válido`, orderId: o.id })),
    ...orders.filter((o) => o.delayReport?.resolution).map((o) => ({ key: `d${o.id}`, at: o.delayReport!.resolution!.at, title: o.delayReport!.resolution!.outcome === "bonificacion" ? "Demora confirmada: 10% de descuento ofrecido" : "Demora revisada: no hubo demora", detail: `#${o.id} · ${o.customer}: ${delayVerdict(o).text}`, orderId: o.id })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const label: Record<Section, string> = { pagos: `Pagos rechazados (${rejected.length})`, preguntas: `Preguntas (${pend.length})`, demoras: `Demoras (${delays.length})`, atendidas: `Atendidas (${log.length})` };

  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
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
            <Text style={styles.phone}>📞 Contactar al cliente: {contactPhone(o)}</Text>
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
            <TextInput testID={`answer-${q.id}`} accessibilityLabel="Escribe tu respuesta al cliente" value={drafts[q.id] ?? ""} onChangeText={(t) => setDrafts((d) => ({ ...d, [q.id]: t }))} placeholder="Escribe tu respuesta para el cliente…" placeholderTextColor="#8a8378" multiline maxLength={1000} style={styles.answer} />
            {!!errors[q.id] && <Text testID={`error-${q.id}`} style={styles.err}>⚠️ {errors[q.id]}</Text>}
            <Button testID={`reply-${q.id}`} label={busy === q.id ? "Guardando…" : "Enviar respuesta y marcar atendida"} onPress={() => run(q.id, () => answerQuestion(q.id, drafts[q.id] ?? ""))} style={{ marginTop: 8 }} />
            <Button testID={`handled-${q.id}`} label="Marcar como atendida (sin respuesta escrita)" variant="light" onPress={() => run(q.id, () => markHandled(q.id))} style={{ marginTop: 8 }} />
          </View>
        ))
      )}

      {section === "demoras" && (
        delays.length === 0 ? <Text style={styles.small} testID="no-delays">Ningún cliente ha reportado demoras. Cuando lo haga, te llegará aquí con la fecha estimada para que veas si tuvo razón.</Text> : delays.map((o) => (
          <View key={o.id} style={[styles.card, { borderLeftColor: "#e0a93c" }]} testID="delay-card">
            <Text style={styles.name}>#{o.id} · {o.customer} reportó demora</Text>
            <Text style={styles.q}>Entrega estimada: {formatWindow(orderEstimate(o).from, orderEstimate(o).to)}</Text>
            <Text style={styles.phone}>📞 Contactar al cliente: {contactPhone(o)}</Text>
            <Text style={styles.small}>{delayVerdict(o).text}</Text>
            <Button label="Ver pedido y responder" variant="light" onPress={() => router.push({ pathname: "/pedido", params: { id: String(o.id) } })} style={{ marginTop: 8 }} />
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
  answer: { minHeight: 64, marginTop: 8, borderWidth: 1, borderColor: colors.lineDark, borderRadius: 12, padding: 10, backgroundColor: "#fff", fontFamily: fonts.body, fontSize: 16, color: colors.ink, textAlignVertical: "top" },
  err: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.redDark, marginTop: 6 },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
});
