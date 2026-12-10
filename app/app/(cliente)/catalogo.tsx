import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { Chip } from "../../components/Chip";
import { Notice } from "../../components/Notice";
import { ProductCard } from "../../components/ProductCard";
import { CATEGORIES, filterByCategory, getProducts, Product } from "../../lib/products";
import { colors, fonts } from "../../lib/theme";

export default function Catalogo() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Todos");
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      setProducts(await getProducts());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = filterByCategory(products, category);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.body}>
      <Text style={styles.h1} accessibilityRole="header">Catálogo</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={c === category} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {status === "loading" && (
        <View style={{ padding: 30 }}>
          <ActivityIndicator color={colors.red} />
          <Text style={styles.loading}>Cargando productos…</Text>
        </View>
      )}
      {status === "error" && <Notice emoji="📡" title="No pudimos cargar los productos" text="Revisa tu conexión e inténtalo otra vez." actionLabel="Reintentar" onAction={load} />}
      {status === "ready" && visible.length === 0 && <Notice emoji="🔎" title="No hay productos en esta categoría" />}
      {status === "ready" && visible.map((p) => <ProductCard key={p.id} product={p} />)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 14, paddingBottom: 24 },
  h1: { fontFamily: fonts.title, fontSize: 21, color: colors.ink, marginBottom: 10 },
  chips: { gap: 8, paddingBottom: 12, paddingRight: 8 },
  loading: { fontFamily: fonts.body, color: colors.muted, textAlign: "center", marginTop: 8 },
});
