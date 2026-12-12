import { ScrollView, StyleSheet } from "react-native";
import { OrderFilter, countOrders, Order } from "../lib/orders";
import { Chip } from "./Chip";

export const FILTERS: { key: OrderFilter; label: string }[] = [
  { key: "en_curso", label: "En curso" },
  { key: "entregados", label: "Entregados" },
  { key: "rechazados", label: "Rechazados" },
  { key: "todos", label: "Todos" },
];

// Fila de filtros con contador (la usan el cliente y el dueño).
export function OrderFilters({ orders, value, onChange }: { orders: Order[]; value: OrderFilter; onChange: (f: OrderFilter) => void }) {
  const counts = countOrders(orders);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {FILTERS.map((f) => <Chip key={f.key} label={`${f.label} (${counts[f.key]})`} selected={value === f.key} onPress={() => onChange(f.key)} />)}
    </ScrollView>
  );
}
const styles = StyleSheet.create({ chips: { gap: 8, paddingBottom: 12, paddingRight: 8 } });
