import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../lib/theme";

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
        <Text style={{ fontSize: 19 }}>{icon}</Text>
        <Text style={[styles.label, focused && styles.labelOn]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

// Barra inferior con botones en relieve; el seleccionado se enciende en rojo.
export function BottomBar({ state, descriptors, emitter, navigateToTab }: BarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: 8 + insets.bottom }]}>
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const onPress = () => {
          const ev = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !ev.defaultPrevented) navigateToTab(route.key);
        };
        return <BarTab key={route.key} testID={`bar-${route.name}`} label={descriptors[route.key].options.title ?? route.name} icon={ICONS[route.name] ?? "•"} focused={focused} onPress={onPress} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 6, padding: 8, backgroundColor: colors.ink },
  tab: { minHeight: 56, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.inkSoft, borderBottomWidth: 4, borderBottomColor: "#0b0909" },
  tabOn: { backgroundColor: colors.red, borderBottomColor: colors.redDark },
  pressed: { transform: [{ translateY: 3 }], borderBottomWidth: 1 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 11, color: "#d8d0c2" },
  labelOn: { fontFamily: fonts.bodyBold, color: "#fff" },
});
