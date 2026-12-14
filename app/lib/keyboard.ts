import { useEffect, useState } from "react";
import { Platform } from "react-native";

// iPhone (Safari): al tocar una caja de texto aparece el teclado y la página puede correrse o agrandarse.
// Aquí se detecta cuándo el teclado está abierto (hay un campo de texto con el cursor), para ocultar la barra de pestañas,
// y se ajusta la altura de la app a la parte visible de la pantalla para que nada se corra.
let open = false;
const subs = new Set<(v: boolean) => void>();
const setOpen = (v: boolean) => {
  if (open === v) return;
  open = v;
  subs.forEach((f) => f(v));
};
let installed = false;

export function installViewportFix(): void {
  if (Platform.OS !== "web" || installed || typeof document === "undefined") return;
  installed = true;
  const isField = (el: EventTarget | Element | null) => !!el && ["INPUT", "TEXTAREA"].includes((el as HTMLElement).tagName);
  const vv = window.visualViewport;
  const sync = () => {
    const root = document.documentElement;
    if (open && vv) root.style.setProperty("--vvh", `${Math.round(vv.height)}px`);
    else root.style.removeProperty("--vvh");
    window.scrollTo(0, 0); // Safari no debe correr la página hacia un lado ni hacia arriba
  };
  document.addEventListener("focusin", (e) => {
    if (isField(e.target)) {
      setOpen(true);
      sync();
    }
  });
  document.addEventListener("focusout", () => {
    setTimeout(() => {
      setOpen(isField(document.activeElement));
      sync();
    }, 60);
  });
  vv?.addEventListener("resize", sync);
  vv?.addEventListener("scroll", sync);
}

export function useKeyboardOpen(): boolean {
  const [v, setV] = useState(open);
  useEffect(() => {
    subs.add(setV);
    setV(open);
    return () => {
      subs.delete(setV);
    };
  }, []);
  return v;
}
