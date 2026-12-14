import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../components/Button";
import { MAX_USER_MESSAGES, reply } from "../../lib/assistant";
import { customerPhone, SHOP_PHONE } from "../../lib/contact";
import { filterOrders, orderStatusLabel, useOrders } from "../../lib/orders";
import { useProducts } from "../../lib/useProduct";
import { useQuestions } from "../../lib/questions";
import { SIDE, useBarSpace } from "../../lib/layout";
import { useKeyboardOpen } from "../../lib/keyboard";
import { ProductImage } from "../../components/ProductImage";
import { colors, fonts, MIN_TOUCH } from "../../lib/theme";

type Msg = { id: number; from: "yo" | "bot"; text: string; productIds?: string[] };
const EXAMPLES = ["¿Qué me recomiendas para ganar masa muscular?", "¿Cuál no tiene lactosa?", "¿Cuánto tarda el envío?"];
const WELCOME: Msg = { id: 0, from: "bot", text: "¡Hola! Soy el asistente de SUPPLEFIT. Escríbeme lo que quieras: recomendaciones, precios, cómo tomar un producto, envíos o el estado de tu pedido." };

export default function Asistente() {
  const barSpace = useBarSpace(10);
  const keyboard = useKeyboardOpen();
  const { orders } = useOrders();
  const { addQuestion, questions } = useQuestions();
  const { products } = useProducts();
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const used = msgs.filter((m) => m.from === "yo").length;
  const left = MAX_USER_MESSAGES - used;

  useEffect(() => { scroll.current?.scrollToEnd({ animated: true }); }, [msgs, typing]);

  const send = (raw: string) => {
    const q = raw.trim();
    if (!q || typing || left <= 0) return;
    setText("");
    setMsgs((m) => [...m, { id: m.length, from: "yo", text: q }]);
    setTyping(true);
    setTimeout(() => {
      const mine = filterOrders(orders.filter((o) => o.mine), "todos")[0];
      const r = reply(q, products, mine ? { id: mine.id, status: orderStatusLabel(mine) } : null);
      if (r.handoff && r.reason) addQuestion({ text: q, customer: "Cliente de prueba", phone: customerPhone(1), reason: r.reason }).catch(() => setMsgs((m) => [...m, { id: m.length, from: "bot", text: `⚠️ No pude avisar a la tienda por un problema de conexión. Escríbeles directo al ${SHOP_PHONE} (número de ejemplo).` }]));
      setMsgs((m) => [...m, { id: m.length, from: "bot", text: r.text, productIds: r.productIds }]);
      setTyping(false);
    }, 600);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.top}>
        <Text style={styles.ai} testID="ai-label">🤖 Generado por IA (simulado) · puede equivocarse</Text>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: SIDE, paddingBottom: 10 }} testID="chat">
        {msgs.map((m) => (
          <View key={m.id} style={[styles.bubble, m.from === "yo" ? styles.me : styles.bot]} testID={m.from === "yo" ? "msg-me" : "msg-bot"}>
            <Text style={[styles.msg, m.from === "yo" && { color: "#fff" }]}>{m.text}</Text>
            {m.productIds?.map((id) => {
              const p = products.find((x) => x.id === id);
              return p ? (
                <Pressable key={id} testID={`prod-${id}`} accessibilityRole="button" onPress={() => router.push({ pathname: "/producto", params: { id } })} style={({ pressed }) => [styles.prod, pressed && { transform: [{ translateY: 2 }] }]}>
                  <ProductImage id={p.id} emoji={p.emoji} size={36} radius={8} emojiSize={18} />
                  <Text style={styles.prodText}>Ver {p.name} ›</Text>
                </Pressable>
              ) : null;
            })}
          </View>
        ))}
        {questions.length > 0 && (
          <View style={styles.mine} testID="my-questions">
            <Text style={styles.mineTitle}>📨 Mis preguntas a la tienda</Text>
            {questions.map((q) => (
              <View key={q.id} style={styles.mineItem} testID="my-question">
                <Text style={styles.msg}>Tú: “{q.text}”</Text>
                {q.answer ? <Text style={[styles.msg, { fontFamily: fonts.bodyBold, marginTop: 4 }]} testID="my-answer">💬 Respuesta de la tienda: {q.answer}</Text> : <Text style={styles.hint} testID="my-pending">⏳ La tienda todavía no responde.</Text>}
              </View>
            ))}
          </View>
        )}
        {typing && <View style={[styles.bubble, styles.bot]} testID="typing"><Text style={styles.msg}>Escribiendo…</Text></View>}
        {used === 0 && (
          <View style={{ gap: 8, marginTop: 6 }}>
            <Text style={styles.hint}>Por ejemplo:</Text>
            {EXAMPLES.map((e) => <Button key={e} label={e} variant="light" onPress={() => send(e)} />)}
          </View>
        )}
      </ScrollView>
      <View style={[styles.bar, { paddingBottom: keyboard ? 10 : barSpace }]}>
        {left <= 0 ? (
          <Text style={styles.limit} testID="limit">Llegaste al límite de mensajes de la demo ({MAX_USER_MESSAGES}). Sal de la demo para empezar de nuevo.</Text>
        ) : (
          <>
            <Text style={styles.left} testID="left">Te quedan {left} mensajes en esta demo</Text>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <TextInput testID="chat-input" value={text} onChangeText={setText} onSubmitEditing={() => send(text)} placeholder="Escribe tu pregunta…" placeholderTextColor="#8a8378" style={styles.input} maxLength={300} returnKeyType="send" accessibilityLabel="Escribe tu pregunta al asistente" />
              <Button testID="chat-send" label="Enviar" onPress={() => send(text)} style={{ minWidth: 80 }} />
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: "#efe5c9", paddingHorizontal: 18, paddingVertical: 6 },
  ai: { fontFamily: fonts.bodyMedium, fontSize: 12, color: "#4a3f1c" },
  bubble: { maxWidth: "88%", borderRadius: 16, padding: 10, marginBottom: 8 },
  bot: { alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line },
  me: { alignSelf: "flex-end", backgroundColor: colors.red },
  msg: { fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  prod: { minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4, marginTop: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.bone, borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark },
  prodText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
  mine: { backgroundColor: "#fff7e0", borderRadius: 14, padding: 10, marginTop: 10, borderWidth: 1, borderColor: "#e0c97a" },
  mineTitle: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink, marginBottom: 6 },
  mineItem: { paddingVertical: 6, borderTopWidth: 1, borderTopColor: "#ecdca0" },
  hint: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.muted },
  bar: { paddingTop: 10, paddingHorizontal: 18, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.line },
  left: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted, marginBottom: 8 },
  limit: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.redDark },
  input: { flex: 1, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: colors.lineDark, borderRadius: 12, paddingHorizontal: 12, backgroundColor: "#fff", fontFamily: fonts.body, fontSize: 16, color: colors.ink },
});
