import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { Notice } from "../components/Notice";
import { QtyStepper } from "../components/QtyStepper";
import { NutritionTable } from "../components/NutritionTable";
import { ShippingPicker } from "../components/ShippingPicker";
import { SHIPPING } from "../lib/shipping";
import { Tag } from "../components/Tag";
import { useCart } from "../lib/cart";
import { highlights } from "../lib/products";
import { lineTotal, unitPrice } from "../lib/pricing";
import { useSession } from "../lib/session";
import { colors, fonts } from "../lib/theme";
import { useProducts } from "../lib/useProduct";
import { SIDE, useBarSpace } from "../lib/layout";

export default function Producto() {
  const barSpace = useBarSpace();
  const { session, loading } = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, retry, byId } = useProducts();
  const { add, shipping, setShipping } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading) return null;
  if (!session) return <Redirect href="/" />;
  const product = id ? byId(String(id)) : undefined;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={{ padding: SIDE, paddingBottom: barSpace }}>
        <BackBar />
        {status === "loading" && <ActivityIndicator color={colors.red} style={{ margin: 30 }} />}
        {status === "error" && <Notice emoji="📡" title="No pudimos cargar el producto" actionLabel="Reintentar" onAction={retry} />}
        {status === "ready" && !product && <Notice emoji="🔎" title="No encontramos este producto" actionLabel="Ir al catálogo" onAction={() => router.dismissTo("/catalogo")} />}
        {status === "ready" && product && (
          <View style={styles.card}>
            <View style={styles.hero}>
              <Text style={{ fontSize: 64 }}>{product.emoji}</Text>
            </View>
            <Text style={styles.name} accessibilityRole="header">{product.name}</Text>
            <Text style={styles.size}>{product.presentation} · {product.servings} porciones</Text>
            <View style={styles.tags}>{highlights(product).map((t) => <Tag key={t} label={t} />)}</View>

            <Section title="¿Para qué sirve?" text={product.purpose} />
            <Section title="¿Para quién es?" text={product.audience} />
            <Text style={styles.h3}>Información nutricional</Text>
            <NutritionTable n={product.nutrition} servingSize={product.servingSize} />
            <Section title="Ingredientes" text={product.ingredients} />
            <Section title="Lactosa y alérgenos" text={`${product.lactose} ${product.allergens}`} />
            <Section title="Modo de uso" text={product.usage} />
            {product.warning ? <View style={styles.warn}><Text style={styles.warnText}>⚠️ {product.warning}</Text></View> : null}
            <Text style={styles.example}>Información de ejemplo. Confirma siempre con la etiqueta del producto; no sustituye la asesoría de un profesional de la salud.</Text>

            <View style={styles.priceBox}>
              <Text style={styles.price} testID="unit-price">${unitPrice(product, qty)} <Text style={styles.per}>c/u</Text></Text>
              <Text style={styles.wholesale}>
                {qty >= product.wholesaleMinQty ? "✓ Precio por mayor aplicado" : `Por mayor desde ${product.wholesaleMinQty} u.: $${product.wholesalePrice} c/u`}
              </Text>
            </View>

            <View style={styles.qtyRow}>
              <Text style={styles.label}>Cantidad</Text>
              <QtyStepper qty={qty} onChange={(n) => { setQty(n); setAdded(false); }} />
            </View>
            <Text style={styles.total} testID="line-total">Subtotal: ${lineTotal(product, qty)}</Text>
            <ShippingPicker value={shipping} onChange={(m) => { setShipping(m); setAdded(false); }} />
            <Text style={styles.total} testID="with-shipping">Con envío: ${lineTotal(product, qty) + SHIPPING[shipping].cost}</Text>

            <Button testID="add-to-cart" label="Agregar al carrito" onPress={() => { add(product.id, qty); setAdded(true); }} />
            {added && (
              <View style={styles.added} accessibilityRole="alert">
                <Text style={styles.addedText}>✓ Agregado al carrito</Text>
                <Button label="Ver carrito" variant="light" onPress={() => router.dismissTo("/carrito")} style={{ marginTop: 8 }} />
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <View>
      <Text style={styles.h3}>{title}</Text>
      <Text style={styles.long}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  size: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.red, marginTop: 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  h3: { fontFamily: fonts.title, fontSize: 15, color: colors.ink, marginTop: 16, marginBottom: 4 },
  warn: { backgroundColor: "#f6e3e0", borderRadius: 10, padding: 10, marginTop: 12 },
  warnText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.redDark, lineHeight: 19 },
  example: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, marginTop: 12 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 14 },
  hero: { height: 140, borderRadius: 12, backgroundColor: "#e8dfcd", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.title, fontSize: 20, color: colors.ink, marginTop: 12 },
  long: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, lineHeight: 21 },
  priceBox: { marginTop: 14 },
  price: { fontFamily: fonts.title, fontSize: 26, color: colors.red },
  per: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  wholesale: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  qtyRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 14 },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  total: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink, marginTop: 10 },
  added: { marginTop: 10, backgroundColor: "#e3eee1", borderRadius: 12, padding: 12 },
  addedText: { fontFamily: fonts.bodyBold, color: "#2f5a35", textAlign: "center" },
});
