import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { SodaCan } from "@/components/SodaCan";
import { useBox } from "@/lib/box";
import { FLAVORS, PRICE_PER_CAN, boxCount, formatEuro, type BoxSize } from "@/lib/flavors";

export const Route = createFileRoute("/build")({
  head: () => ({
    meta: [
      { title: "Build your box — FizzBox" },
      { name: "description", content: "Mix your own 12 or 24 can box of prebiotic soda." },
      { property: "og:title", content: "Build your box — FizzBox" },
      { property: "og:description", content: "Mix your own 12 or 24 can box of prebiotic soda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Build,
});

function Build() {
  const { size, items, setSize, add, remove } = useBox();
  const navigate = useNavigate();
  const count = boxCount(items);
  const full = count === size;
  const pct = (count / size) * 100;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-40 pt-12">
      <h1 className="font-display text-4xl font-bold">Build your box</h1>
      <p className="mt-2 text-muted-foreground">Pick a size, then fill it with your favorite flavors.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {([12, 24] as BoxSize[]).map((s) => (
          <button key={s} onClick={() => setSize(s)} aria-pressed={size === s}
            className={`rounded-2xl border-2 p-4 text-left transition ${size === s ? "border-primary bg-accent" : "bg-card"}`}>
            <div className="font-display text-xl font-bold">{s}-pack</div>
            <div className="text-sm text-muted-foreground">{formatEuro(s * PRICE_PER_CAN)}</div>
          </button>
        ))}
      </div>

      {count === 0 && (
        <p className="mt-6 rounded-2xl bg-muted p-4 text-center text-muted-foreground">🥤 Your box is empty. Tap + to add your first can!</p>
      )}

      <ul className="mt-6 space-y-3">
        {FLAVORS.map((f) => {
          const q = items[f.id] ?? 0;
          return (
            <li key={f.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border bg-card p-3 shadow-soft">
              <div className="rounded-2xl p-2" style={{ backgroundColor: `color-mix(in oklab, var(${f.colorVar}) 35%, var(--card))` }}>
                <SodaCan colorVar={f.colorVar} label={f.name} className="h-14 w-auto" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-display font-semibold">{f.name}</div>
                <div className="text-sm text-muted-foreground">{formatEuro(PRICE_PER_CAN)}</div>
              </div>
              <div className="flex items-center gap-2">
                <button aria-label={`Remove ${f.name}`} onClick={() => remove(f.id)} disabled={q === 0}
                  className="flex size-9 items-center justify-center rounded-full bg-muted disabled:opacity-40"><Minus className="size-4" /></button>
                <span className="w-6 text-center font-semibold" aria-label={`${f.name} quantity`}>{q}</span>
                <button aria-label={`Add ${f.name}`} onClick={() => add(f.id)} disabled={full}
                  className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><Plus className="size-4" /></button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div>
              <div className="font-display text-lg font-bold" data-testid="progress">{count}/{size}</div>
              <div className="text-sm text-muted-foreground">Total {formatEuro(count * PRICE_PER_CAN)}</div>
            </div>
            <button disabled={!full} onClick={() => navigate({ to: "/summary" })}
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-40">
              {full ? "Continue" : `Add ${size - count} more`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
