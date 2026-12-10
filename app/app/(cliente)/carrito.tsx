import { ScrollView } from "react-native";
import { Notice } from "../../components/Notice";

export default function Carrito() {
  return (
    <ScrollView contentContainerStyle={{ padding: 14 }}>
      <Notice emoji="🛒" title="Carrito: próximamente" text="Aquí verás los productos que agregues. Llega en el próximo incremento." />
    </ScrollView>
  );
}
