import { createFileRoute, Link } from "@tanstack/react-router";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { SodaCan } from "@/components/SodaCan";
import { EmptyState } from "@/components/Layout";
import { useBox } from "@/lib/box";
import { FLAVORS, PRICE_PER_CAN, boxCount, formatEuro } from "@/lib/flavors";

export const Route = createFileRoute("/summary")({
  head: () => ({
    meta: [
      { title: "Your box — FizzBox" },
      { name: "description", content: "Review your FizzBox before checkout." },
      { property: "og:title", content: "Your box — FizzBox" },
      { property: "og:description", content: "Review your FizzBox before checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Summary,
});

function Summary() {
  const { items, size } = useBox();
  const { user } = useAuth();
  const navigate = useNavigate();
  const count = boxCount(items);
  const chosen = FLAVORS.filter((f) => (items[f.id] ?? 0) > 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Your box</h1>
      {count === 0 ? (
        <div className="mt-8">
          <EmptyState emoji="📦" title="Your box is feeling empty" text="Let's fill it with something bubbly.">
            <Link to="/build" className="inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Build your box</Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border bg-card p-5 shadow-soft">
          <p className="text-sm text-muted-foreground">{size}-pack · {count}/{size} cans</p>
          {count < size && (
            <p className="mt-3 rounded-2xl bg-muted p-3 text-sm">Almost there! Add {size - count} more can{size - count > 1 ? "s" : ""} to fill your box.</p>
          )}
          <ul className="mt-4 divide-y">
            {chosen.map((f) => {
              const q = items[f.id] ?? 0;
              return (
                <li key={f.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <SodaCan colorVar={f.colorVar} label={f.name} className="h-12 w-auto" />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{f.name}</div>
                    <div className="text-sm text-muted-foreground">{q} × {formatEuro(PRICE_PER_CAN)}</div>
                  </div>
                  <div className="font-semibold">{formatEuro(q * PRICE_PER_CAN)}</div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-4 font-display text-xl font-bold">
            <span>Total</span><span>{formatEuro(count * PRICE_PER_CAN)}</span>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link to="/build" className="rounded-full bg-muted px-6 py-3 text-center font-semibold">Edit box</Link>
            <button disabled={count < size} onClick={() => void (user ? navigate({ to: "/checkout" }) : navigate({ to: "/auth", search: { redirect: "/summary" } }))}
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-40">Checkout</button>
          </div>
        </div>
      )}
    </div>
  );
}
