import { ReactNode, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

// Sección desplegable: el título siempre se ve, el contenido se abre al tocarlo (menos texto junto).
export function Collapsible({ title, children, startOpen = false, testID }: { title: string; children: ReactNode; startOpen?: boolean; testID?: string }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <View style={styles.wrap}>
      <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.chev}>{open ? "▲" : "▼"}</Text>
      </Pressable>
      {open && <View style={styles.body} testID={testID ? `${testID}-body` : undefined}>{children}</View>}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { borderTopWidth: 1, borderTopColor: colors.line },
  head: { minHeight: MIN_TOUCH + 4, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  chev: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.red },
  body: { paddingBottom: 14 },
});
