import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path, Polygon, Rect, Text as SvgText } from "react-native-svg";
import { BODEGA, control, destFor, MAP_H, MAP_W, routePoint, truckProgress } from "../lib/map";
import { Order } from "../lib/orders";
import { STAGE_MS, stageIndex } from "../lib/tracking";
import { fonts, colors } from "../lib/theme";

// Mapa satelital SIMULADO (dibujo, no es un mapa real ni usa servicios externos).
const COLOR = { rechazado: "#d0605a", entregado: "#7fbf86", ruta: "#8fb4ee", preparando: "#f0d98a" };

function markerColor(o: Order): string {
  if (o.payment === "rechazado") return COLOR.rechazado;
  if (o.deliveredAt) return COLOR.entregado;
  const st = stageIndex(o.events);
  return st >= 3 ? COLOR.ruta : COLOR.preparando;
}

// Bloques de "ciudad" repartidos de forma fija (misma imagen siempre).
function blocks() {
  const out: { x: number; y: number; w: number; h: number; c: string }[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let gx = 0; gx < 8; gx++)
    for (let gy = 0; gy < 5; gy++) {
      const x = 12 + gx * 48 + rnd() * 6;
      const y = 10 + gy * 50 + rnd() * 6;
      out.push({ x, y, w: 26 + rnd() * 12, h: 24 + rnd() * 12, c: rnd() > 0.5 ? "#5d7a52" : "#6b8559" });
    }
  return out;
}

export function SatelliteMap({ orders, nowMs, onlyId }: { orders: Order[]; nowMs: number; onlyId?: number }) {
  const city = useMemo(blocks, []);
  const shown = orders.filter((o) => (onlyId ? o.id === onlyId : true) && o.payment !== "pendiente");
  return (
    <View testID="satellite-map" accessibilityLabel="Mapa satelital simulado con la bodega y los destinos de los pedidos">
      <Svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width="100%" style={{ aspectRatio: MAP_W / MAP_H, borderRadius: 14 }}>
        <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill="#4a6741" />
        {city.map((b, i) => <Rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} rx={3} />)}
        <Path d="M0 120 C100 90 160 170 260 130 S380 110 400 140 L400 165 C370 140 280 160 250 160 S100 120 0 150 Z" fill="#35577a" opacity={0.9} />
        <Path d="M0 100 L400 100 M0 180 L400 180 M120 0 L120 260 M280 0 L280 260" stroke="#c9c2a8" strokeWidth={2} opacity={0.35} />
        {shown.map((o) => {
          const d = destFor(o.id);
          const c = control(d);
          const st = stageIndex(o.events);
          const col = markerColor(o);
          const verifiedMs = o.verifiedAt ? new Date(o.verifiedAt).getTime() : nowMs;
          const inStage = nowMs - (verifiedMs + (st - 1) * STAGE_MS);
          const prog = o.payment === "verificado" ? truckProgress(st, inStage, STAGE_MS) : null;
          const t = prog !== null ? routePoint(d, prog) : null;
          return (
            <G key={o.id}>
              {st >= 3 && o.payment === "verificado" && <Path d={`M${BODEGA.x} ${BODEGA.y} Q${c.x} ${c.y} ${d.x} ${d.y}`} stroke="#fff" strokeWidth={1.8} strokeDasharray="5 4" fill="none" opacity={0.8} />}
              <Circle cx={d.x} cy={d.y} r={9} fill={col} stroke="#171414" strokeWidth={2} />
              <SvgText x={d.x} y={d.y + 3.5} fontSize={9} fontWeight="bold" fill="#171414" textAnchor="middle">{String(o.id).slice(-2)}</SvgText>
              {t && o.payment === "verificado" && !o.deliveredAt && (
                <G>
                  <Circle cx={t.x} cy={t.y} r={7} fill="#fff" stroke="#a8403c" strokeWidth={2.5} />
                  <SvgText x={t.x} y={t.y + 3} fontSize={9} textAnchor="middle">🚚</SvgText>
                </G>
              )}
            </G>
          );
        })}
        <Polygon points={`${BODEGA.x},${BODEGA.y - 12} ${BODEGA.x + 11},${BODEGA.y + 8} ${BODEGA.x - 11},${BODEGA.y + 8}`} fill="#f4efe6" stroke="#171414" strokeWidth={2} />
        <SvgText x={BODEGA.x} y={BODEGA.y + 22} fontSize={10} fontWeight="bold" fill="#fff" textAnchor="middle">Bodega</SvgText>
      </Svg>
      <Text style={styles.note}>Mapa simulado (dibujo de ejemplo, no es un mapa real).</Text>
      <View style={styles.legend}>
        {[["Preparando", COLOR.preparando], ["En ruta", COLOR.ruta], ["Entregado", COLOR.entregado], ["Rechazado", COLOR.rechazado]].map(([l, c]) => (
          <View key={l} style={styles.leg}><View style={[styles.dot, { backgroundColor: c }]} /><Text style={styles.legText}>{l}</Text></View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, marginTop: 4 },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 6 },
  leg: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: "#171414" },
  legText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.ink },
});
