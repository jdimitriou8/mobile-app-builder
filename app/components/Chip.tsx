import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

type Props = { label: string; selected: boolean; onPress: () => void };

// Chip con relieve; al seleccionarlo hace una animación de "salto" y se pone oscuro con ✓.
export function Chip({ label, selected, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (selected) {
      scale.setValue(0.88);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }).start();
    }
  }, [selected, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
      >
        <Text style={[styles.text, selected && styles.textSelected]}>{selected ? "✓ " : ""}{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: 22, justifyContent: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4, borderBottomColor: colors.lineDark },
  selected: { backgroundColor: colors.ink, borderColor: colors.ink, borderBottomColor: "#000" },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  text: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink },
  textSelected: { color: colors.bone, fontFamily: fonts.bodyBold },
});
