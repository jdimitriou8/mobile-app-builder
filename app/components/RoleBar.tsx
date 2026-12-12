import { router, usePathname } from "expo-router";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCart } from "../lib/cart";
import { useSession } from "../lib/session";
import { colors } from "../lib/theme";
import { BarTab } from "./BottomBar";

// Barra inferior para las pantallas que se abren "encima" de las pestañas (producto, pedido, perfil, privacidad).
// Así la barra se ve SIEMPRE, con las mismas pestañas que le corresponden a cada rol.
const CLIENT = [["catalogo", "Catálogo"], ["carrito", "Carrito"], ["pedidos", "Pedidos"], ["asistente", "Asistente"]] as const;
const OWNER = [["flujo", "Flujo"], ["mapa", "Mapa"], ["seguimiento", "Pedidos"], ["atencion", "Atención"]] as const;
const ICONS: Record<string, string> = { catalogo: "🛍️", carrito: "🛒", pedidos: "📦", asistente: "🤖", flujo: "📊", mapa: "🛰️", atencion: "🔔", seguimiento: "📋" };
// Qué pestaña "contiene" cada pantalla, para dejarla encendida.
const PARENT: Record<string, string> = { "/producto": "catalogo", "/pedido": "pedidos" };
export const BAR_ROUTES = ["/producto", "/pedido", "/perfil", "/privacidad"];

export function RoleBar() {
  const { session } = useSession();
  const { count } = useCart();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  if (!session || !BAR_ROUTES.includes(path)) return null;
  const owner = session.role === "dueno";
  const items = owner ? OWNER : CLIENT;
  const parent = owner && path === "/pedido" ? "seguimiento" : PARENT[path];
  return (
    <View style={[styles.bar, { paddingBottom: 8 + insets.bottom }]} testID="role-bar">
      {items.map(([name, label]) => (
        <BarTab key={name} testID={`bar-${name}`} label={name === "carrito" && count > 0 ? `Carrito (${count})` : label} icon={ICONS[name]} focused={parent === name} onPress={() => router.dismissTo(`/${name}` as "/catalogo")} />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({ bar: { flexDirection: "row", gap: 6, padding: 8, backgroundColor: colors.ink } });
