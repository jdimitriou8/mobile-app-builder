import { Link, Redirect, router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { useOrders } from "../lib/orders";
import { useSession } from "../lib/session";
import { colors, fonts } from "../lib/theme";

export default function Welcome() {
  const { session, loading, startDemo } = useSession();
  const { seedShop } = useOrders();

  if (!loading && session) return <Redirect href={session.role === "dueno" ? "/flujo" : "/catalogo"} />;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.emoji}>💪</Text>
        <Text style={styles.title}>Suplementos para tu entrenamiento</Text>
        <Text style={styles.text}>Mira el catálogo, haz tu pedido y sigue por dónde va. Todo en un solo lugar.</Text>

        <Button testID="demo-cliente" label="Probar como cliente" onPress={async () => { await startDemo("cliente"); router.replace("/catalogo"); }} style={{ alignSelf: "stretch", marginTop: 22 }} />
        <Text style={styles.small}>Entras al instante, sin registro ni correo. Los datos son de ejemplo.</Text>

        <Button testID="demo-dueno" label="Probar como dueño" variant="light" onPress={async () => { seedShop(); await startDemo("dueno"); router.replace("/flujo"); }} style={{ alignSelf: "stretch", marginTop: 16 }} />
        <Text style={styles.small}>Mira cómo ve el negocio el dueño: flujo de pedidos, mapa y avisos.</Text>

        <Link href="/privacidad" style={styles.link} accessibilityRole="link">
          Política de privacidad
        </Link>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 24, alignItems: "center", justifyContent: "center", flexGrow: 1 },
  emoji: { fontSize: 56 },
  title: { fontFamily: fonts.title, fontSize: 24, color: colors.ink, textAlign: "center", marginTop: 12 },
  text: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: "center", marginTop: 10 },
  small: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: "center", marginTop: 10 },
  link: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.red, marginTop: 28, textDecorationLine: "underline", padding: 12 },
});
