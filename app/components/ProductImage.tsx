import { Image, StyleSheet, Text, View } from "react-native";
import { PRODUCT_IMAGES } from "../lib/productImages";

// Foto del producto si existe en assets/productos/; si no, su emoji.
export function ProductImage({ id, emoji, size, radius = 12, emojiSize }: { id: string; emoji: string; size: number | "100%"; radius?: number; emojiSize: number }) {
  const src = PRODUCT_IMAGES[id];
  const box = typeof size === "number" ? { width: size, height: size } : { width: "100%" as const, height: 160 };
  return (
    <View testID={src ? "img-photo" : "img-emoji"} style={[styles.box, box, { borderRadius: radius }]}>
      {src ? <Image source={src} accessibilityLabel="Foto del producto" resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : <Text style={{ fontSize: emojiSize }}>{emoji}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({ box: { backgroundColor: "#e8dfcd", alignItems: "center", justifyContent: "center", overflow: "hidden" } });
