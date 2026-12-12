import { Redirect, router, Tabs } from "expo-router";
import { View } from "react-native";
import { AppHeader } from "../../components/AppHeader";
import { DemoBar } from "../../components/DemoBar";
import { BottomBar } from "../../components/BottomBar";
import { useCart } from "../../lib/cart";
import { useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { useSession } from "../../lib/session";
import { colors } from "../../lib/theme";

export default function ClienteLayout() {
  const { session, loading, signOut } = useSession();
  const { count, clear } = useCart();
  const { reset } = useOrders();
  const { resetQuestions } = useQuestions();
  // Al salir se borra todo lo de la demo: carrito y pedidos.
  const exitDemo = async () => {
    clear();
    reset();
    resetQuestions();
    await signOut();
  };
  if (loading) return null;
  if (!session) return <Redirect href="/" />;
  if (session.role === "dueno") return <Redirect href="/flujo" />;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader actionLabel={session.demo ? "Salir de la demo" : "Salir"} onAction={exitDemo} secondLabel={session.demo ? undefined : "Mi perfil"} onSecond={() => router.push("/perfil")} />
      <DemoBar />
      <Tabs tabBar={(props) => <BottomBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bone } }}>
        <Tabs.Screen name="catalogo" options={{ title: "Catálogo" }} />
        <Tabs.Screen name="carrito" options={{ title: count > 0 ? `Carrito (${count})` : "Carrito" }} />
        <Tabs.Screen name="pedidos" options={{ title: "Pedidos" }} />
        <Tabs.Screen name="asistente" options={{ title: "Asistente" }} />
      </Tabs>
    </View>
  );
}
