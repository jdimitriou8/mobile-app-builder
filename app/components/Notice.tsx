import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../lib/theme";
import { Button } from "./Button";

type Props = { emoji: string; title: string; text?: string; actionLabel?: string; onAction?: () => void };

// Mensaje para estados vacíos, de error o "próximamente".
export function Notice({ emoji, title, text, actionLabel, onAction }: Props) {
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={{ marginTop: 14, alignSelf: "stretch" }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 20, alignItems: "center", marginVertical: 10 },
  emoji: { fontSize: 38 },
  title: { fontFamily: fonts.title, fontSize: 16, color: colors.ink, marginTop: 8, textAlign: "center" },
  text: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginTop: 6, textAlign: "center" },
});
