// @ts-ignore: las pruebas corren en Node (sin tipos de Node instalados en la app)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BAR_GAP, BAR_HEIGHT, BAR_SIDE, SIDE } from "../lib/layoutConstants";

describe("diseño: márgenes y barra flotante", () => {
  it("los márgenes son cómodos y la barra queda separada de los bordes", () => {
    expect(SIDE).toBeGreaterThanOrEqual(16);
    expect(BAR_SIDE).toBeGreaterThanOrEqual(12);
    expect(BAR_GAP).toBeGreaterThanOrEqual(8);
    expect(BAR_HEIGHT).toBeGreaterThanOrEqual(56);
  });
  it("el HTML publicado pide viewport-fit=cover y barra de estado translúcida (zonas seguras del iPhone)", () => {
    const script = readFileSync(new URL("../scripts/postexport.mjs", import.meta.url), "utf8");
    expect(script).toContain("viewport-fit=cover");
    expect(script).toContain("black-translucent");
  });
  it("la barra de vidrio usa desenfoque y forma de píldora", () => {
    const glass = readFileSync(new URL("../components/GlassBar.tsx", import.meta.url), "utf8");
    expect(glass).toContain("backdropFilter");
    expect(glass).toContain("borderRadius: 999");
  });
});
