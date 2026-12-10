import { router } from "expo-router";
import { View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { Notice } from "../components/Notice";

export default function NotFound() {
  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <View style={{ padding: 16 }}>
        <Notice emoji="🧭" title="No encontramos esta página" text="Puede que el enlace esté mal escrito." actionLabel="Ir al inicio" onAction={() => router.replace("/")} />
      </View>
    </View>
  );
}
