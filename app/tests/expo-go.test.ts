// @ts-ignore: las pruebas corren en Node (sin tipos de Node instalados en la app)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");
const deps = JSON.parse(read("../package.json")).dependencies as Record<string, string>;

describe("compatibilidad con Expo Go y publicación (EAS Update)", () => {
  it("usa solo librerías que Expo Go ya incluye (más JavaScript puro)", () => {
    const permitidas = ["@expo-google-fonts/plus-jakarta-sans", "@expo-google-fonts/sora", "@expo/metro-runtime", "@react-native-async-storage/async-storage", "@supabase/supabase-js", "expo", "expo-constants", "expo-font", "expo-linking", "expo-router", "expo-status-bar", "expo-updates", "react", "react-dom", "react-native", "react-native-safe-area-context", "react-native-screens", "react-native-svg", "react-native-url-polyfill", "react-native-web"];
    for (const d of Object.keys(deps)) expect(permitidas, `librería no revisada para Expo Go: ${d}`).toContain(d);
  });
  it("la configuración de publicación está lista (runtimeVersion, canal y flujo manual)", () => {
    const app = JSON.parse(read("../app.json")).expo;
    expect(app.runtimeVersion).toBeDefined();
    expect(JSON.parse(read("../eas.json")).build.preview.channel).toBe("preview");
    const wf = read("../../.github/workflows/publicar-expo-go.yml");
    expect(wf).toContain("workflow_dispatch");
    expect(wf).toContain("secrets.EXPO_TOKEN");
    expect(wf).toContain("verificar-publicacion.mjs");
    expect(wf).not.toMatch(/EXPO_TOKEN:\s*[A-Za-z0-9_-]{20,}/);
  });
  it("el revisor de publicación busca llaves secretas y exige la publishable", () => {
    const s = read("../scripts/verificar-publicacion.mjs");
    for (const w of ["sb_secret_", '"service" + "_role"', "PRIVATE KEY", "sb_publishable_"]) expect(s).toContain(w);
  });
  it("el código nativo no usa APIs solo de navegador sin protegerlas", () => {
    for (const f of ["../lib/keyboard.ts", "../lib/layout.ts", "../components/GlassBar.tsx"]) expect(read(f), f).toContain("Platform");
  });
});
