import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

type Props = { actionLabel?: string; onAction?: () => void };

export function AppHeader({ actionLabel, onAction }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: 12 + insets.top }]}>
      <Text style={styles.logo} accessibilityRole="header">
        SUPPLE<Text style={{ color: "#d0605a" }}>FIT</Text>
      </Text>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={({ pressed }) => [styles.action, pressed && { transform: [{ translateY: 2 }] }]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.ink, paddingHorizontal: 16, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { color: colors.bone, fontFamily: fonts.title, fontSize: 19, letterSpacing: 1.5 },
  action: { minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: 18, backgroundColor: colors.bone, justifyContent: "center", borderBottomWidth: 3, borderBottomColor: colors.lineDark },
  actionText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
});
