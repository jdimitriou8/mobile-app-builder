import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "../lib/theme";
import { GlassBar } from "./GlassBar";

// Tipos mínimos de lo que entrega la barra de pestañas.
type BarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string } }>;
  emitter: { emit: (e: { type: "tabPress"; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
};

const ICONS: Record<string, string> = { catalogo: "🛍️", carrito: "🛒", pedidos: "📦", asistente: "🤖", flujo: "📊", mapa: "🛰️", atencion: "🔔", seguimiento: "📋" };

export function BarTab({ label, icon, focused, onPress, testID }: { label: string; icon: string; focused: boolean; onPress: () => void; testID?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (focused) {
      scale.setValue(0.88);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }).start();
    }
  }, [focused, scale]);
  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
      <Pressable
        testID={testID}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        onPress={onPress}
        style={({ pressed }) => [styles.tab, focused && styles.tabOn, pressed && styles.pressed]}
      >
        <Text style={{ fontSize: 19, lineHeight: 24 }}>{icon}</Text>
        <Text numberOfLines={1} style={[styles.label, focused && styles.labelOn]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

// Barra inferior con botones en relieve; el seleccionado se enciende en rojo.
export function BottomBar({ state, descriptors, emitter, navigateToTab }: BarProps) {
  return (
    <GlassBar testID="tab-bar">
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const onPress = () => {
          const ev = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !ev.defaultPrevented) navigateToTab(route.key);
        };
        return <BarTab key={route.key} testID={`bar-${route.name}`} label={descriptors[route.key].options.title ?? route.name} icon={ICONS[route.name] ?? "•"} focused={focused} onPress={onPress} />;
      })}
    </GlassBar>
  );
}

const styles = StyleSheet.create({
  // La pestaña activa es una "gota": píldora roja con brillo arriba.
  tab: { flex: 1, minHeight: 54, paddingHorizontal: 2, paddingVertical: 3, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  tabOn: { backgroundColor: colors.red, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.35)", shadowColor: colors.redDark, shadowOpacity: 0.45, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  pressed: { opacity: 0.7, transform: [{ scale: 0.95 }] },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.inkSoft, textAlign: "center" },
  labelOn: { fontFamily: fonts.bodyBold, color: "#fff" },
});
