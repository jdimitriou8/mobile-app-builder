import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { colors, fonts } from "../lib/theme";
import { SIDE, useBarSpace } from "../lib/layout";

// Página pública: se abre en /privacidad sin necesidad de entrar a la app.
const SECTIONS: { title: string; text: string }[] = [
  { title: "Responsable", text: "SUPPLEFIT, tienda de suplementos deportivos de Guayaquil, Ecuador. Correo de contacto: justindimitrakis1@gmail.com." },
  { title: "Datos que recopilamos", text: "En esta versión de prueba no pedimos correo, nombre, teléfono ni dirección. Al tocar \"Probar como cliente\" se guarda en tu propio dispositivo que entraste en modo demostración, y también tu carrito, tus pedidos de ejemplo y las preguntas que le escribas al asistente que no pudo responder (para que la tienda las vea). El asistente de esta versión es simulado: no envía tus mensajes a ningún servicio de inteligencia artificial. Los productos, pedidos y mensajes que ves son datos de ejemplo." },
  { title: "Si creas una cuenta", text: "Si prefieres crear una cuenta en vez de probar la demo, te pedimos tu correo electrónico, una contraseña y tu nombre. Opcionalmente puedes agregar tu teléfono. Con tu cuenta se guardan en la nube (Supabase) tus pedidos, con lo que compraste, el envío elegido y las fechas, y las preguntas que el asistente no pudo responder. La contraseña se guarda cifrada: nadie de la tienda la puede ver." },
  { title: "Quién ve tus datos", text: "Solo tú ves tus pedidos y tus datos. El dueño de la tienda ve tu nombre, tu teléfono y tus pedidos para poder atenderte y contactarte; ninguna otra persona. Esto lo garantizan reglas de seguridad en la base de datos, no solo la app." },
  { title: "Para qué los usamos", text: "Solo para que la app recuerde que ya entraste y tu carrito y tus pedidos, y puedas seguir donde te quedaste. No los usamos para publicidad ni los vendemos." },
  { title: "Servicios de terceros", text: "Supabase (cuentas y base de datos), solo si creas una cuenta. En el modo demostración la app no envía tus datos a ningún servicio externo. Si más adelante conectamos un servicio de inteligencia artificial, actualizaremos esta página e indicaremos qué datos se usan." },
  { title: "Contenido generado por IA", text: "Las recomendaciones del asistente se marcan como \"Generado por IA\", pueden contener errores y no sustituyen la asesoría de un profesional de la salud o de la nutrición." },
  { title: "Conservación y tus derechos", text: "Lo guardado en tu dispositivo lo puedes borrar en cualquier momento tocando \"Salir de la demo\" o limpiando los datos del navegador. Podrás pedir acceso, corrección o eliminación de tus datos escribiendo al correo de contacto." },
  { title: "Menores", text: "La app no está dirigida a menores de 18 años." },
  { title: "Cambios", text: "Publicaremos cualquier cambio en esta misma dirección." },
];

export default function Privacidad() {
  const barSpace = useBarSpace();
  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: barSpace }]}>
        <Text style={styles.h1} accessibilityRole="header">Política de privacidad</Text>
        <Text style={styles.date}>Última actualización: 12 de diciembre de 2026</Text>
        {SECTIONS.map((s) => (
          <View key={s.title} style={{ marginTop: 14 }}>
            <Text style={styles.h2}>{s.title}</Text>
            <Text style={styles.p}>{s.text}</Text>
          </View>
        ))}
        <Button label="Volver al inicio" variant="light" onPress={() => router.replace("/")} style={{ marginTop: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: SIDE, paddingBottom: 40 },
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  date: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 4 },
  h2: { fontFamily: fonts.title, fontSize: 15, color: colors.ink },
  p: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginTop: 4, lineHeight: 21 },
});
