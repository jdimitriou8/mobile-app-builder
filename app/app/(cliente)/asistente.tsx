import { ScrollView } from "react-native";
import { Notice } from "../../components/Notice";

export default function Asistente() {
  return (
    <ScrollView contentContainerStyle={{ padding: 14 }}>
      <Notice emoji="🤖" title="Asistente: próximamente" text="Aquí podrás conversar y pedir recomendaciones. Llega en un próximo incremento." />
    </ScrollView>
  );
}
