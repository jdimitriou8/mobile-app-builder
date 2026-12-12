import { Redirect, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppHeader } from "../components/AppHeader";
import { BackBar } from "../components/BackBar";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { useSession } from "../lib/session";
import { colors, fonts, MIN_TOUCH } from "../lib/theme";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Entrar o crear una cuenta real (el rol dueño lo asigna el administrador en la base de datos, nunca la app).
export default function Ingresar() {
  const { session, loading, signIn, signUp } = useSession();
  const [mode, setMode] = useState<"entrar" | "crear">("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loading && session && !session.demo) return <Redirect href={session.role === "dueno" ? "/flujo" : "/catalogo"} />;

  const submit = async () => {
    setError("");
    setInfo("");
    if (mode === "crear" && name.trim().length < 2) return setError("Escribe tu nombre.");
    if (!EMAIL.test(email.trim())) return setError("Escribe un correo válido, por ejemplo nombre@correo.com.");
    if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    setBusy(true);
    const r = mode === "entrar" ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (!r.ok) return setError(r.message ?? "No pudimos completar la acción.");
    if (r.needsConfirm) return setInfo("¡Cuenta creada! Te enviamos un correo: abre el enlace para confirmarla y luego entra aquí.");
    router.replace("/");
  };

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
          <BackBar fallback="/" label="← Volver" />
          <Text style={styles.h1} accessibilityRole="header">{mode === "entrar" ? "Entrar a tu cuenta" : "Crear cuenta"}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
            <Chip label="Entrar" selected={mode === "entrar"} onPress={() => { setMode("entrar"); setError(""); setInfo(""); }} />
            <Chip label="Crear cuenta" selected={mode === "crear"} onPress={() => { setMode("crear"); setError(""); setInfo(""); }} />
          </View>

          {mode === "crear" && <Field label="Tu nombre" testID="in-name" value={name} onChangeText={setName} autoComplete="name" />}
          <Field label="Correo electrónico" testID="in-email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <Field label="Contraseña (mínimo 8 caracteres)" testID="in-password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === "entrar" ? "current-password" : "new-password"} />

          {error ? <Text style={styles.error} accessibilityRole="alert" testID="in-error">{error}</Text> : null}
          {info ? <Text style={styles.info} accessibilityRole="alert" testID="in-info">{info}</Text> : null}
          <Button testID="in-submit" label={busy ? "Un momento…" : mode === "entrar" ? "Entrar" : "Crear mi cuenta"} onPress={busy ? () => {} : submit} />
          <Text style={styles.small}>Al crear una cuenta aceptas la política de privacidad. Tu contraseña se guarda cifrada y nadie de la tienda la puede ver.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({ label, testID, ...rest }: { label: string; testID: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput testID={testID} accessibilityLabel={label} placeholderTextColor="#8a8378" style={styles.input} {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink, marginBottom: 4 },
  input: { minHeight: MIN_TOUCH, borderWidth: 1, borderColor: colors.lineDark, borderRadius: 12, paddingHorizontal: 12, backgroundColor: "#fff", fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  error: { fontFamily: fonts.bodyMedium, color: colors.redDark, backgroundColor: "#f6e3e0", padding: 10, borderRadius: 10, marginBottom: 10 },
  info: { fontFamily: fonts.bodyMedium, color: "#2f5a35", backgroundColor: "#d9e8d6", padding: 10, borderRadius: 10, marginBottom: 10 },
  small: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 12 },
});
