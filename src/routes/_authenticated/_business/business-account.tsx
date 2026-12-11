import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState } from "@/components/Layout";
import { OrderCard } from "@/components/OrderList";
import { btnPrimary, btnSoft } from "@/components/Field";

const q = queryOptions({
  queryKey: ["orders", "wholesale"],
  queryFn: async () => {
    const { data, error } = await supabase.from("orders").select("*").eq("channel", "wholesale").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/_authenticated/_business/business-account")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  head: () => ({ meta: [{ title: "Business account — FizzBox" }, { name: "robots", content: "noindex" }] }),
  errorComponent: () => <p className="p-12 text-center">We couldn't load your orders. Please refresh.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: BusinessAccount,
});

function BusinessAccount() {
  const { data: orders } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const reorder = useMutation({
    mutationFn: async (id: string) => {
      const o = orders.find((x) => x.id === id);
      if (!o) throw new Error("missing");
      const { error } = await supabase.from("orders").insert({
        channel: "wholesale", box_size: 1, items: o.items, full_name: o.full_name, street: o.street,
        postal_code: o.postal_code, city: o.city, country: o.country,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Reorder placed! 🎉"); void qc.invalidateQueries({ queryKey: ["orders"] }); },
    onError: () => toast.error("Couldn't reorder. Please try again."),
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Business account</h1>
      <h2 className="mt-8 font-display text-2xl font-semibold">Past orders</h2>
      {orders.length === 0 ? (
        <div className="mt-4">
          <EmptyState emoji="📦" title="No wholesale orders yet" text="Stock up your fridge with a case or two.">
            <Link to="/wholesale" className={btnPrimary}>See wholesale prices</Link>
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} action={
              <button className={btnSoft} disabled={reorder.isPending} onClick={() => reorder.mutate(o.id)}>Reorder</button>
            } />
          ))}
        </ul>
      )}
    </div>
  );
}
