// Lee assets/productos/ y genera lib/productImages.ts (id del producto → imagen). Si no hay fotos, queda vacío y la app usa emojis.
import { readdirSync, writeFileSync, existsSync } from "node:fs";
const dir = new URL("../assets/productos/", import.meta.url);
const files = existsSync(dir) ? readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
const lines = files.map((f) => `  ${JSON.stringify(f.replace(/\.[^.]+$/, ""))}: require("../assets/productos/${f}"),`);
writeFileSync(new URL("../lib/productImages.ts", import.meta.url), `// GENERADO por scripts/gen-imagenes.mjs: no editar a mano.\nimport type { ImageSourcePropType } from "react-native";\n\nexport const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {\n${lines.join("\n")}\n};\n`);
console.log(`Imágenes de productos: ${files.length}`);
