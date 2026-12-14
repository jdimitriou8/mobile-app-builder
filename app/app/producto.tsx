import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { Collapsible } from "../components/Collapsible";
import { ProductImage } from "../components/ProductImage";
import { Notice } from "../components/Notice";
import { QtyStepper } from "../components/QtyStepper";
import { NutritionTable } from "../components/NutritionTable";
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
  const { add } = useCart();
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
            <ProductImage id={product.id} emoji={product.emoji} size="100%" radius={12} emojiSize={64} />
            <Text style={styles.name} accessibilityRole="header">{product.name}</Text>
            <Text style={styles.size}>{product.presentation} · {product.servings} porciones</Text>
            <View style={styles.tags}>{highlights(product).map((t) => <Tag key={t} label={t} />)}</View>

            <Text style={styles.purpose}>{product.purpose}</Text>
            {product.warning ? <View style={styles.warn}><Text style={styles.warnText}>⚠️ {product.warning}</Text></View> : null}

            <View style={{ marginTop: 14 }}>
              <Collapsible testID="sec-modo" title="Modo de uso"><Text style={styles.long}>{product.usage}</Text></Collapsible>
              <Collapsible testID="sec-nutricion" title="Información nutricional"><NutritionTable n={product.nutrition} servingSize={product.servingSize} /></Collapsible>
              <Collapsible testID="sec-para-quien" title="¿Para quién es?"><Text style={styles.long}>{product.audience}</Text></Collapsible>
              <Collapsible testID="sec-ingredientes" title="Ingredientes"><Text style={styles.long}>{product.ingredients}</Text></Collapsible>
              <Collapsible testID="sec-alergenos" title="Lactosa y alérgenos"><Text style={styles.long}>{`${product.lactose} ${product.allergens}`}</Text></Collapsible>
            </View>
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
            <Text style={styles.example}>El envío (Servientrega o repartidor local) se elige una sola vez, al final, en el pago.</Text>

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

const styles = StyleSheet.create({
  size: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.red, marginTop: 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  h3: { fontFamily: fonts.title, fontSize: 15, color: colors.ink, marginTop: 16, marginBottom: 4 },
  warn: { backgroundColor: "#f6e3e0", borderRadius: 10, padding: 12, marginTop: 14 },
  warnText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.redDark, lineHeight: 19 },
  example: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 14 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 18 },
  purpose: { fontFamily: fonts.body, fontSize: 15, color: colors.inkSoft, lineHeight: 23, marginTop: 8 },
  name: { fontFamily: fonts.title, fontSize: 20, color: colors.ink, marginTop: 16 },
  long: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, lineHeight: 21 },
  priceBox: { marginTop: 18 },
  price: { fontFamily: fonts.title, fontSize: 26, color: colors.red },
  per: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  wholesale: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  qtyRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 14 },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  total: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink, marginTop: 10 },
  added: { marginTop: 10, backgroundColor: "#e3eee1", borderRadius: 12, padding: 12 },
  addedText: { fontFamily: fonts.bodyBold, color: "#2f5a35", textAlign: "center" },
});
