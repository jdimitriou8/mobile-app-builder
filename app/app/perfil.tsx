import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { useSession } from "../lib/session";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

const PHONE = /^\+?[0-9 ()-]{7,20}$/;

// Perfil de una cuenta real: nombre y teléfono (para que la tienda pueda contactarte por tus pedidos).
export default function Perfil() {
  const { session, loading, saveProfile } = useSession();
  const [name, setName] = useState(session?.name ?? "");
  const [phone, setPhone] = useState(session?.phone ?? "");
  // La sesión puede terminar de cargar después de abrir la pantalla: se rellenan los campos cuando llega.
  useEffect(() => {
    setName(session?.name ?? "");
    setPhone(session?.phone ?? "");
  }, [session?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  if (loading) return null;
  if (!session || session.demo) return <Redirect href="/" />;

  const save = async () => {
    setError("");
    setMsg("");
    if (name.trim().length < 2) return setError("Escribe tu nombre.");
    if (phone.trim() && !PHONE.test(phone.trim())) return setError("Escribe un teléfono válido, por ejemplo +593 99 123 4567.");
    const r = await saveProfile(name, phone);
    if (!r.ok) return setError(r.message ?? "No pudimos guardar.");
    setMsg("✓ Guardado. Se usará en tus próximos pedidos.");
  };

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <BackBar fallback={session.role === "dueno" ? "/flujo" : "/catalogo"} />
        <Text style={styles.h1} accessibilityRole="header">Mi perfil</Text>
        <Text style={styles.small}>Correo: {session.email}</Text>
        <Text style={styles.label}>Tu nombre</Text>
        <TextInput testID="pf-name" value={name} onChangeText={setName} style={styles.input} maxLength={80} accessibilityLabel="Tu nombre" />
        <Text style={styles.label}>Teléfono (para que la tienda te contacte)</Text>
        <TextInput testID="pf-phone" value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" maxLength={20} placeholder="+593 99 123 4567" placeholderTextColor="#8a8378" accessibilityLabel="Teléfono" />
        <Text style={styles.small}>Solo tú y el dueño de la tienda ven tu teléfono. No lo compartimos con nadie más.</Text>
        {error ? <Text style={styles.error} accessibilityRole="alert" testID="pf-error">{error}</Text> : null}
        {msg ? <Text style={styles.ok} accessibilityRole="alert" testID="pf-ok">{msg}</Text> : null}
        <Button testID="pf-save" label="Guardar" onPress={save} style={{ marginTop: 12 }} />
        <Button label="Volver" variant="light" onPress={() => router.back()} style={{ marginTop: 10 }} />
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink, marginBottom: 6 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink, marginTop: 14, marginBottom: 4 },
  input: { minHeight: MIN_TOUCH, borderWidth: 1, borderColor: colors.lineDark, borderRadius: 12, paddingHorizontal: 12, backgroundColor: "#fff", fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 6 },
  error: { fontFamily: fonts.bodyMedium, color: colors.redDark, backgroundColor: "#f6e3e0", padding: 10, borderRadius: 10, marginTop: 10 },
  ok: { fontFamily: fonts.bodyMedium, color: "#2f5a35", backgroundColor: "#d9e8d6", padding: 10, borderRadius: 10, marginTop: 10 },
});
