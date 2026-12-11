import { flavorName, formatEuro } from "@/lib/flavors";
import type { Json } from "@/integrations/supabase/types";

export type OrderRow = { id: string; created_at: string; box_size: number; items: Json; total: number; purchase_type: string; channel: string };
export type Item = { flavor: string; qty: number; case_size?: number };

export const asItems = (j: Json): Item[] => (Array.isArray(j) ? (j as unknown as Item[]) : []);

export function OrderCard({ order, action }: { order: OrderRow; action?: React.ReactNode }) {
  const items = asItems(order.items);
  return (
    <li className="rounded-3xl border bg-card p-4 shadow-soft">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0">
          <div className="font-display font-semibold">
            {new Date(order.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </div>
          <div className="text-sm text-muted-foreground">
            {order.box_size} cans{order.purchase_type === "subscription" ? " · monthly subscription" : ""}
          </div>
        </div>
        <div className="font-semibold">{formatEuro(Number(order.total))}</div>
      </div>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
        {items.map((i, idx) => (
          <li key={idx} className="rounded-full bg-muted px-3 py-1">
            {i.case_size ? `${i.qty} × ${i.case_size}-can case ${flavorName(i.flavor)}` : `${i.qty} × ${flavorName(i.flavor)}`}
          </li>
        ))}
      </ul>
      {action && <div className="mt-3">{action}</div>}
    </li>
  );
}
