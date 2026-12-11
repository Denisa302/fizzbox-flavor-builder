import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { FLAVORS, PRICE_PER_CAN, WHOLESALE_CASES, casePrice, formatEuro, type CaseSize } from "@/lib/flavors";
import { AddressFields, emptyAddress, fakePay, validateAddress } from "@/components/Address";
import { btnPrimary } from "@/components/Field";

export const Route = createFileRoute("/_authenticated/_business/wholesale")({
  head: () => ({ meta: [{ title: "Wholesale — FizzBox" }, { name: "robots", content: "noindex" }] }),
  component: Wholesale,
});

function Wholesale() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [address, setAddress] = useState(emptyAddress);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const key = (f: string, s: number) => `${f}|${s}`;
  const total = Object.entries(cart).reduce((t, [k, q]) => t + q * casePrice(Number(k.split("|")[1]) as CaseSize), 0);

  async function order(e: React.FormEvent) {
    e.preventDefault();
    const v = validateAddress(address);
    setErrors(v.errors);
    if (!v.data || total === 0) return;
    setBusy(true);
    try {
      await fakePay();
      const items = Object.entries(cart).filter(([, q]) => q > 0).map(([k, qty]) => {
        const [flavor, s] = k.split("|");
        return { flavor: flavor ?? "", case_size: Number(s), qty };
      });
      const { error } = await supabase.from("orders").insert({ channel: "wholesale", box_size: 1, items, ...v.data });
      if (error) throw error;
      toast.success("Wholesale order placed! We'll ship it soon 🎉");
      await navigate({ to: "/business-account" });
    } catch {
      toast.error("Couldn't place your order. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={order} className="mx-auto max-w-4xl space-y-8 px-4 py-12" noValidate>
      <div>
        <h1 className="font-display text-4xl font-bold">Wholesale</h1>
        <p className="mt-2 text-muted-foreground">Bigger cases, bigger savings. <Link to="/samples" className="font-semibold text-primary">Request free samples →</Link></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {WHOLESALE_CASES.map((c) => (
          <div key={c.size} className="rounded-3xl border bg-card p-5 text-center shadow-soft">
            <div className="font-display text-2xl font-bold">{c.size} cans</div>
            <div className="mt-1 text-3xl font-bold text-primary">{formatEuro(casePrice(c.size))}</div>
            <div className="text-sm text-muted-foreground line-through">{formatEuro(c.size * PRICE_PER_CAN)}</div>
            <span className="mt-2 inline-block rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">Save {c.discount * 100}%</span>
          </div>
        ))}
      </div>
      <section className="rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Build your order</h2>
        <div className="mt-3 space-y-3">
          {FLAVORS.map((f) => (
            <div key={f.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="font-semibold">{f.name}</div>
              <div className="grid grid-cols-3 gap-2">
                {WHOLESALE_CASES.map((c) => (
                  <label key={c.size} className="text-xs text-muted-foreground">{c.size}-case
                    <input type="number" min={0} max={999} value={cart[key(f.id, c.size)] ?? 0}
                      onChange={(e) => setCart({ ...cart, [key(f.id, c.size)]: Math.max(0, Math.min(999, Number(e.target.value) || 0)) })}
                      className="mt-1 w-full rounded-xl border bg-card px-2 py-1.5 text-foreground" />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-right font-display text-xl font-bold">Total {formatEuro(total)}</div>
      </section>
      <section className="rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="mb-3 font-display text-xl font-semibold">Delivery address</h2>
        <AddressFields value={address} onChange={setAddress} errors={errors} nameLabel="Contact name" />
      </section>
      <button type="submit" disabled={busy || total === 0} className={`${btnPrimary} w-full`}>{busy ? "Processing payment…" : `Pay ${formatEuro(total)}`}</button>
    </form>
  );
}
