import { ScrollView } from "react-native";
import { Notice } from "../../components/Notice";

export default function Pedidos() {
  return (
    <ScrollView contentContainerStyle={{ padding: 14 }}>
      <Notice emoji="📦" title="Pedidos: próximamente" text="Aquí verás el estado y el mapa de tus pedidos. Llega en un próximo incremento." />
    </ScrollView>
  );
}
