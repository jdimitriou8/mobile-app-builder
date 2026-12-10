import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { colors, fonts } from "../lib/theme";

type Props = { label: string; onPress: () => void; variant?: "primary" | "light"; style?: ViewStyle; testID?: string };

// Botón con relieve: se "hunde" al presionarlo.
export function Button({ label, onPress, variant = "primary", style, testID }: Props) {
  const primary = variant === "primary";
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.light,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, { color: primary ? "#fff" : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, borderBottomWidth: 4 },
  primary: { backgroundColor: colors.red, borderBottomColor: colors.redDark },
  light: { backgroundColor: "#fff", borderColor: colors.lineDark, borderWidth: 1, borderBottomWidth: 4 },
  pressed: { transform: [{ translateY: 3 }], borderBottomWidth: 1 },
  label: { fontFamily: fonts.bodyBold, fontSize: 15 },
});
