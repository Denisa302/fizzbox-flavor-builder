import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { currentAccount } from "@/lib/auth";
import { useBox } from "@/lib/box";
import { FLAVORS, boxCount, formatEuro, oncePrice, subscriptionPrice } from "@/lib/flavors";
import { AddressFields, emptyAddress, fakePay, validateAddress } from "@/components/Address";
import { EmptyState } from "@/components/Layout";
import { btnPrimary } from "@/components/Field";

export const Route = createFileRoute("/_authenticated/checkout")({
  beforeLoad: async () => {
    const acc = await currentAccount();
    if (acc?.type === "business") throw redirect({ to: "/wholesale" });
  },
  head: () => ({ meta: [{ title: "Checkout — FizzBox" }, { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

function Checkout() {
  const { items, size, clear } = useBox();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<"once" | "subscription">("once");
  const [address, setAddress] = useState(emptyAddress);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [busy, setBusy] = useState(false);
  const count = boxCount(items);

  if (count !== size) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState emoji="📦" title="Your box isn't full yet" text={`Fill your ${size}-pack before checking out.`}>
          <Link to="/build" className={btnPrimary}>Back to my box</Link>
        </EmptyState>
      </div>
    );
  }

  const once = oncePrice(count);
  const monthly = subscriptionPrice(count);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const v = validateAddress(address);
    setErrors(v.errors);
    if (!v.data) return;
    setBusy(true);
    try {
      await fakePay();
      const lineItems = Object.entries(items).map(([flavor, qty]) => ({ flavor, qty }));
      const { data: order, error } = await supabase.from("orders")
        .insert({ channel: "retail", purchase_type: plan, box_size: size, items: lineItems, ...v.data })
        .select("id").single();
      if (error) throw error;
      if (plan === "subscription") {
        const { error: se } = await supabase.from("subscriptions").insert({ order_id: order.id, box_size: size, items: lineItems, monthly_price: 0 });
        if (se) throw se;
      }
      clear();
      toast.success(plan === "subscription" ? "You're subscribed! Your first box is on its way 🎉" : "Payment received! Your box is on its way 🎉");
      await navigate({ to: "/account" });
    } catch {
      toast.error("Something went wrong with your order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={pay} className="mx-auto max-w-2xl space-y-6 px-4 py-12" noValidate>
      <h1 className="font-display text-4xl font-bold">Checkout</h1>
      <section className="rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="font-display text-xl font-semibold">How would you like it?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {([
            { k: "once", title: "Buy once", price: formatEuro(once), sub: "One box, delivered" },
            { k: "subscription", title: "Subscribe monthly and save 15%", price: `${formatEuro(monthly)}/month`, sub: `Instead of ${formatEuro(once)} · pause anytime` },
          ] as const).map((o) => (
            <button type="button" key={o.k} aria-pressed={plan === o.k} onClick={() => setPlan(o.k)}
              className={`rounded-2xl border-2 p-4 text-left ${plan === o.k ? "border-primary bg-accent" : "bg-card"}`}>
              <div className="font-semibold">{o.title}</div>
              <div className="mt-1 font-display text-2xl font-bold">{o.price}</div>
              <div className="text-sm text-muted-foreground">{o.sub}</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {size}-pack: {FLAVORS.filter((f) => items[f.id]).map((f) => `${items[f.id]}× ${f.name}`).join(", ")}
        </p>
      </section>
      <section className="rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="mb-3 font-display text-xl font-semibold">Delivery address</h2>
        <AddressFields value={address} onChange={setAddress} errors={errors} />
      </section>
      <section className="rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Payment</h2>
        <p className="mt-1 text-sm text-muted-foreground">Demo mode: no real money is charged.</p>
        <label className="mt-3 block">
          <span className="text-sm font-semibold">Card number</span>
          <input value={card} onChange={(e) => setCard(e.target.value)} className="mt-1 w-full rounded-xl border bg-card px-3 py-2.5" />
        </label>
      </section>
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
        {busy ? "Processing payment…" : `Pay ${plan === "once" ? formatEuro(once) : `${formatEuro(monthly)}/month`}`}
      </button>
    </form>
  );
}
