import { StyleSheet, Text, View } from "react-native";
import { Nutrition } from "../lib/products";
import { colors, fonts } from "../lib/theme";

export function NutritionTable({ n, servingSize }: { n: Nutrition; servingSize: string }) {
  const rows: { k: string; v: string; sub?: boolean }[] = [
    { k: "Calorías", v: `${n.calories} kcal` },
    { k: "Proteína", v: `${n.protein} g` },
    { k: "Carbohidratos", v: `${n.carbs} g` },
    { k: "de los cuales azúcares", v: `${n.sugar} g`, sub: true },
    { k: "Grasa total", v: `${n.fat} g` },
  ];
  if (n.caffeineMg) rows.push({ k: "Cafeína", v: `${n.caffeineMg} mg` });
  return (
    <View testID="nutrition">
      <Text style={styles.serving}>Por porción: {servingSize}</Text>
      {rows.map((r) => (
        <View key={r.k} style={styles.row}>
          <Text style={[styles.k, r.sub && styles.sub]}>{r.k}</Text>
          <Text style={styles.v}>{r.v}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  serving: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.muted, marginBottom: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.line },
  k: { fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  sub: { paddingLeft: 14, color: colors.muted },
  v: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
});
