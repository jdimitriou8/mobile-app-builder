import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { Notice } from "../../components/Notice";
import { ShippingPicker } from "../../components/ShippingPicker";
import { SHIPPING } from "../../lib/shipping";
import { QtyStepper } from "../../components/QtyStepper";
import { useSession } from "../../lib/session";
import { useCart } from "../../lib/cart";
import { DemoOutcome, useOrders } from "../../lib/orders";
import { cartTotals, lineTotal, Line, unitPrice } from "../../lib/pricing";
import { ProductImage } from "../../components/ProductImage";
import { colors, fonts } from "../../lib/theme";
import { useProducts } from "../../lib/useProduct";
import { SIDE, useBarSpace } from "../../lib/layout";

export default function Carrito() {
  const barSpace = useBarSpace();
  const { items, setQty, remove, clear, shipping: method, setShipping } = useCart();
  const { createOrder } = useOrders();
  const { status, retry, byId } = useProducts();
  const [receipt, setReceipt] = useState(false);
  const [outcome, setOutcome] = useState<DemoOutcome>("valido");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { session } = useSession();

  if (items.length === 0) {
    return (
      <ScrollView contentContainerStyle={{ padding: 14 }}>
        <Text style={styles.h1} accessibilityRole="header">Carrito</Text>
        <Notice emoji="🛒" title="Tu carrito está vacío" text="Agrega productos desde el catálogo." actionLabel="Ver catálogo" onAction={() => router.replace("/catalogo")} />
      </ScrollView>
    );
  }
  if (status === "loading") return <ActivityIndicator color={colors.red} style={{ margin: 40 }} />;
  if (status === "error") return <ScrollView contentContainerStyle={{ padding: 14 }}><Notice emoji="📡" title="No pudimos cargar tu carrito" actionLabel="Reintentar" onAction={retry} /></ScrollView>;

  const lines: Line[] = items.flatMap((i) => {
    const product = byId(i.productId);
    return product ? [{ product, qty: i.qty }] : [];
  });
  const { subtotal, shipping, total } = cartTotals(lines, method);

  const confirm = async () => {
    if (busy) return;
    if (!receipt) {
      setError("Adjunta tu comprobante de transferencia para confirmar el pedido.");
      return;
    }
    setBusy(true);
    let order;
    try {
      order = await createOrder({
      items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, emoji: l.product.emoji, qty: l.qty, unitPrice: unitPrice(l.product, l.qty) })),
      subtotal,
      shipping,
      shippingMethod: method,
      total,
      demoOutcome: outcome,
      });
    } catch {
      setBusy(false);
      setError("No pudimos crear tu pedido. Revisa tu conexión y vuelve a intentar.");
      return;
    }
    setBusy(false);
    clear();
    setReceipt(false);
    setError("");
    router.push({ pathname: "/pedido", params: { id: String(order.id) } });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
      <Text style={styles.h1} accessibilityRole="header">Carrito</Text>
      {lines.map(({ product, qty }) => (
        <View key={product.id} style={styles.card} testID={`cart-${product.id}`}>
          <View style={styles.row}>
            <ProductImage id={product.id} emoji={product.emoji} size={56} radius={10} emojiSize={28} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.muted}>${unitPrice(product, qty)} c/u{qty >= product.wholesaleMinQty ? " · precio por mayor ✓" : ""}</Text>
            </View>
            <Text style={styles.price}>${lineTotal(product, qty)}</Text>
          </View>
          <View style={[styles.row, { justifyContent: "space-between", marginTop: 8 }]}>
            <QtyStepper qty={qty} onChange={(n) => setQty(product.id, n)} />
            <Button label="Quitar" variant="light" onPress={() => remove(product.id)} style={{ minHeight: 44, paddingHorizontal: 14 }} />
          </View>
        </View>
      ))}

      <ShippingPicker value={method} onChange={setShipping} />

      <View style={[styles.card, { marginTop: 8 }]}>
        <View style={styles.row}><Text style={styles.flex}>Subtotal</Text><Text testID="subtotal">${subtotal}</Text></View>
        <View style={styles.row}><Text style={styles.flex}>Envío · {SHIPPING[method].label} ({SHIPPING[method].estimate})</Text><Text testID="shipping-cost">${shipping}</Text></View>
        <View style={styles.row}><Text style={[styles.flex, styles.bold]}>Total</Text><Text style={[styles.bold, { color: colors.red }]} testID="total">${total}</Text></View>
      </View>

      <Text style={styles.h2}>Pago por transferencia</Text>
      <View style={styles.card}>
        <Text style={styles.muted}>Banco de ejemplo · Cuenta 000-000-000 · SUPPLEFIT</Text>
        <Text style={styles.muted}>Transfiere ${total} y adjunta tu comprobante. Se verifica automáticamente, sin esperar a nadie.</Text>
        <Button testID="attach" label={receipt ? "✓ comprobante_demo.jpg adjuntado" : "Adjuntar comprobante (simulado)"} variant="light" onPress={() => { setReceipt((r) => !r); setError(""); }} style={{ marginTop: 10 }} />
        <View style={styles.demo}>
          <Text style={styles.demoTitle}>Solo para el prototipo (el pago es simulado): resultado de la verificación</Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
            <Chip label="Comprobante válido" selected={outcome === "valido"} onPress={() => setOutcome("valido")} />
            <Chip label="Monto no coincide" selected={outcome === "monto_distinto"} onPress={() => setOutcome("monto_distinto")} />
          </View>
        </View>
      </View>
      {error ? <Text style={styles.error} accessibilityRole="alert" testID="error">{error}</Text> : null}
      {session && !session.demo && !session.phone ? <Text style={styles.warn}>📞 Agrega tu teléfono en "Mi perfil" para que la tienda pueda contactarte por tu pedido.</Text> : null}
      <Button testID="confirm" label={busy ? "Un momento…" : "Confirmar pedido"} onPress={confirm} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 21, color: colors.ink, marginBottom: 10 },
  h2: { fontFamily: fonts.title, fontSize: 16, color: colors.ink, marginTop: 8, marginBottom: 8 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 12, marginBottom: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  flex: { flex: 1, fontFamily: fonts.body, color: colors.ink },
  name: { fontFamily: fonts.title, fontSize: 14, color: colors.ink },
  muted: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  price: { fontFamily: fonts.bodyBold, color: colors.red, fontSize: 16 },
  bold: { fontFamily: fonts.bodyBold, fontSize: 16 },
  error: { fontFamily: fonts.bodyMedium, color: colors.redDark, backgroundColor: "#f6e3e0", padding: 10, borderRadius: 10, marginBottom: 6 },
  warn: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#4a3f1c", backgroundColor: "#efe5c9", padding: 10, borderRadius: 10, marginBottom: 8 },
  demo: { marginTop: 12, backgroundColor: "#efe5c9", borderRadius: 10, padding: 10, borderWidth: 1, borderStyle: "dashed", borderColor: "#b39b4d" },
  demoTitle: { fontFamily: fonts.bodyMedium, fontSize: 12, color: "#4a3f1c" },
});
