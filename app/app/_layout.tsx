import "react-native-url-polyfill/auto"; // el celular (Expo Go) no trae el manejo de direcciones web completo que usa Supabase
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { Sora_700Bold } from "@expo-google-fonts/sora";
import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { CartProvider } from "../lib/cart";
import { OrdersProvider } from "../lib/orders";
import { QuestionsProvider } from "../lib/questions";
import { SessionProvider } from "../lib/session";
import { installViewportFix } from "../lib/keyboard";
import { RoleBar } from "../components/RoleBar";
import { colors } from "../lib/theme";

export default function RootLayout() {
  useEffect(() => installViewportFix(), []);
  const [fontsLoaded, fontError] = useFonts({
    Sora_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
  });
  // Si las tipografías fallan, la app sigue con la letra del sistema.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SessionProvider>
      <CartProvider>
      <OrdersProvider>
      <QuestionsProvider>
      <StatusBar style="light" />
      {/* En computador la app se ve como un celular centrado. */}
      <View style={{ flex: 1, backgroundColor: colors.page, alignItems: "center" }}>
        <View style={{ flex: 1, width: "100%", maxWidth: 480, backgroundColor: colors.bone }}>
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bone } }} />
          </View>
          <RoleBar />
        </View>
      </View>
      </QuestionsProvider>
      </OrdersProvider>
      </CartProvider>
    </SessionProvider>
  );
}
