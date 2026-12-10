import { StyleSheet, Text, View } from "react-native";
import { Product } from "../lib/products";
import { colors, fonts } from "../lib/theme";

export function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.card} testID={`product-${product.id}`}>
      <View style={styles.img}>
        <Text style={{ fontSize: 30 }}>{product.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.desc}>{product.shortDescription}</Text>
        <Text style={styles.price}>${product.price}</Text>
        <Text style={styles.wholesale}>
          Por mayor (desde {product.wholesaleMinQty} u.): ${product.wholesalePrice} c/u
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", gap: 12, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderBottomWidth: 3, borderRadius: 14, padding: 12, marginBottom: 10 },
  img: { width: 64, height: 64, borderRadius: 12, backgroundColor: "#e8dfcd", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  desc: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 2 },
  price: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.red, marginTop: 4 },
  wholesale: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
});
