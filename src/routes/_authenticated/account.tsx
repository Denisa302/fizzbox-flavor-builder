import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { currentAccount } from "@/lib/auth";
import { flavorName, formatEuro } from "@/lib/flavors";
import { EmptyState } from "@/components/Layout";
import { OrderCard, asItems } from "@/components/OrderList";
import { btnPrimary, btnSoft } from "@/components/Field";

const ordersQuery = queryOptions({
  queryKey: ["orders", "retail"],
  queryFn: async () => {
    const { data, error } = await supabase.from("orders").select("id,created_at,box_size,items,total,purchase_type,channel").eq("channel", "retail").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});
const subsQuery = queryOptions({
  queryKey: ["subscriptions"],
  queryFn: async () => {
    const { data, error } = await supabase.from("subscriptions").select("id,box_size,items,monthly_price,status,created_at").neq("status", "canceled").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/_authenticated/account")({
  beforeLoad: async () => {
    const acc = await currentAccount();
    if (acc?.type === "business") throw redirect({ to: "/business-account" });
  },
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(ordersQuery), context.queryClient.ensureQueryData(subsQuery)]),
  head: () => ({ meta: [{ title: "My account — FizzBox" }, { name: "robots", content: "noindex" }] }),
  errorComponent: () => <p className="p-12 text-center">We couldn't load your account. Please refresh.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: Account,
});

function Account() {
  const { data: orders } = useSuspenseQuery(ordersQuery);
  const { data: subs } = useSuspenseQuery(subsQuery);
  const qc = useQueryClient();
  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "paused" | "canceled" }) => {
      const { error } = await supabase.from("subscriptions").update({ status }).eq("id", id);
      if (error) throw error;
      return status;
    },
    onSuccess: (s) => {
      toast.success(s === "paused" ? "Subscription paused" : s === "active" ? "Subscription resumed" : "Subscription canceled");
      void qc.invalidateQueries({ queryKey: ["subscriptions"] });
    },
    onError: () => toast.error("Couldn't update your subscription. Please try again."),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
      <h1 className="font-display text-4xl font-bold">My account</h1>
      <section>
        <h2 className="font-display text-2xl font-semibold">Subscription</h2>
        {subs.length === 0 ? (
          <div className="mt-4"><EmptyState emoji="🔁" title="No active subscription" text="Subscribe at checkout and save 15% every month." /></div>
        ) : (
          <ul className="mt-4 space-y-3">
            {subs.map((s) => (
              <li key={s.id} className="rounded-3xl border bg-card p-5 shadow-soft">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-lg font-semibold">{s.box_size}-pack every month</div>
                    <div className="text-sm text-muted-foreground">{asItems(s.items).map((i) => `${i.qty}× ${flavorName(i.flavor)}`).join(", ")}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatEuro(Number(s.monthly_price))}/mo</div>
                    <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${s.status === "active" ? "bg-accent text-accent-foreground" : "bg-muted"}`}>{s.status === "active" ? "Active" : "Paused"}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className={btnSoft} disabled={update.isPending}
                    onClick={() => update.mutate({ id: s.id, status: s.status === "active" ? "paused" : "active" })}>
                    {s.status === "active" ? "Pause" : "Resume"}
                  </button>
                  <button className={btnSoft} disabled={update.isPending}
                    onClick={() => { if (confirm("Cancel your subscription?")) update.mutate({ id: s.id, status: "canceled" }); }}>Cancel</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="font-display text-2xl font-semibold">Past orders</h2>
        {orders.length === 0 ? (
          <div className="mt-4">
            <EmptyState emoji="🫧" title="No orders yet" text="Your first fizzy box is just a few taps away.">
              <Link to="/build" className={btnPrimary}>Build your box</Link>
            </EmptyState>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">{orders.map((o) => <OrderCard key={o.id} order={o} />)}</ul>
        )}
      </section>
    </div>
  );
}
