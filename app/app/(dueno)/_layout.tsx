import { Redirect, router, Tabs } from "expo-router";
import { View } from "react-native";
import { AppHeader } from "../../components/AppHeader";
import { BottomBar } from "../../components/BottomBar";
import { DemoBar } from "../../components/DemoBar";
import { useCart } from "../../lib/cart";
import { useOrders } from "../../lib/orders";
import { useQuestions } from "../../lib/questions";
import { useSession } from "../../lib/session";
import { colors } from "../../lib/theme";

export default function DuenoLayout() {
  const { session, loading, signOut } = useSession();
  const { clear } = useCart();
  const { reset, orders } = useOrders();
  const { resetQuestions, questions } = useQuestions();
  const pending = questions.filter((q) => q.status === "pendiente").length + orders.filter((o) => o.payment === "rechazado").length + orders.filter((o) => o.delayReport && !o.delayReport.resolution).length;
  const exitDemo = async () => {
    clear();
    reset();
    resetQuestions();
    await signOut();
  };
  if (loading) return null;
  if (!session) return <Redirect href="/" />;
  if (session.role !== "dueno") return <Redirect href="/catalogo" />;
  return (
    <View style={{ flex: 1 }}>
      <AppHeader actionLabel={session.demo ? "Salir de la demo" : "Salir"} onAction={exitDemo} secondLabel={session.demo ? undefined : "Mi perfil"} onSecond={() => router.push("/perfil")} />
      <DemoBar />
      <Tabs tabBar={(props) => <BottomBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bone } }}>
        <Tabs.Screen name="flujo" options={{ title: "Flujo" }} />
        <Tabs.Screen name="mapa" options={{ title: "Mapa" }} />
        <Tabs.Screen name="seguimiento" options={{ title: "Pedidos" }} />
        <Tabs.Screen name="atencion" options={{ title: pending > 0 ? `Atención (${pending})` : "Atención" }} />
      </Tabs>
    </View>
  );
}
