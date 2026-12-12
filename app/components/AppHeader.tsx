import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { safe } from "../lib/layout";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

type Props = { actionLabel?: string; onAction?: () => void; secondLabel?: string; onSecond?: () => void };

export function AppHeader({ actionLabel, onAction, secondLabel, onSecond }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: safe(14, "top", insets.top) }]}>
      <Text style={styles.logo} accessibilityRole="header">
        SUPPLE<Text style={{ color: "#d0605a" }}>FIT</Text>
      </Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
      {secondLabel ? (
        <Pressable testID="header-second" accessibilityRole="button" onPress={onSecond} style={({ pressed }) => [styles.action, pressed && { transform: [{ translateY: 2 }] }]}>
          <Text style={styles.actionText}>{secondLabel}</Text>
        </Pressable>
      ) : null}
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={({ pressed }) => [styles.action, pressed && { transform: [{ translateY: 2 }] }]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.ink, paddingHorizontal: 20, paddingBottom: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { color: colors.bone, fontFamily: fonts.title, fontSize: 19, letterSpacing: 1.5 },
  action: { minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: 18, backgroundColor: colors.bone, justifyContent: "center", borderBottomWidth: 3, borderBottomColor: colors.lineDark },
  actionText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
});
