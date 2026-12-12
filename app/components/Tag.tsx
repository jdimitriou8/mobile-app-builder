import { StyleSheet, Text } from "react-native";
import { colors, fonts } from "../lib/theme";

export function Tag({ label }: { label: string }) {
  return <Text style={styles.tag}>{label}</Text>;
}

const styles = StyleSheet.create({
  tag: { fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.inkSoft, backgroundColor: "#ebe3d2", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: "hidden" },
});
