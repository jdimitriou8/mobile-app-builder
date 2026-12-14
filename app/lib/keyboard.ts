import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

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
  if (installed) return;
  if (Platform.OS !== "web") {
    // En el celular (Expo Go o app instalada) basta con escuchar cuándo aparece y desaparece el teclado.
    installed = true;
    const show = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hide = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    Keyboard.addListener(show, () => setOpen(true));
    Keyboard.addListener(hide, () => setOpen(false));
    return;
  }
  if (typeof document === "undefined") return;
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
