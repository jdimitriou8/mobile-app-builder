import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useOrders } from "../lib/orders";
import { useSession } from "../lib/session";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

// Barra delgada de la demo: permite saltar entre las dos vistas sin perder los datos.
export function DemoBar() {
  const { session, switchRole } = useSession();
  const { seedShop } = useOrders();
  if (!session?.demo) return null;
  const owner = session.role === "dueno";
  const go = async () => {
    if (owner) {
      await switchRole("cliente");
      router.replace("/catalogo");
    } else {
      seedShop();
      await switchRole("dueno");
      router.replace("/flujo");
    }
  };
  return (
    <View style={styles.bar}>
      <Text style={styles.text}>Modo demostración · {owner ? "Vista del dueño" : "Vista del cliente"}</Text>
      <Pressable testID="switch-role" accessibilityRole="button" onPress={go} style={({ pressed }) => [styles.btn, pressed && { transform: [{ translateY: 2 }] }]}>
        <Text style={styles.btnText}>{owner ? "Ver como cliente" : "Ver como dueño"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#efe5c9", paddingLeft: 14, paddingRight: 8, paddingVertical: 4 },
  text: { fontFamily: fonts.bodyMedium, fontSize: 11, color: "#4a3f1c", flex: 1 },
  btn: { minHeight: MIN_TOUCH, paddingHorizontal: 12, justifyContent: "center", borderRadius: 16, backgroundColor: colors.ink, borderBottomWidth: 3, borderBottomColor: "#000" },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.bone },
});
