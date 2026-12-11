import { SodaCan } from "./SodaCan";
import { PRICE_PER_CAN, formatEuro, type Flavor } from "@/lib/flavors";

export function FlavorCard({ flavor, showNutrition = true }: { flavor: Flavor; showNutrition?: boolean }) {
  return (
    <article className="flex flex-col rounded-3xl border bg-card p-5 shadow-soft">
      <div className="flex justify-center rounded-2xl py-6" style={{ backgroundColor: `color-mix(in oklab, var(${flavor.colorVar}) 35%, var(--card))` }}>
        <SodaCan colorVar={flavor.colorVar} label={flavor.name} className="h-40 w-auto" />
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
        <h3 className="font-display text-xl font-semibold">{flavor.name}</h3>
        <span className="font-semibold text-primary">{formatEuro(PRICE_PER_CAN)}<span className="text-xs text-muted-foreground"> / can</span></span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{flavor.description}</p>
      {showNutrition && (
        <div className="mt-4 rounded-2xl bg-muted p-3">
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div><div className="font-semibold">{flavor.calories}</div><div className="text-xs text-muted-foreground">kcal</div></div>
            <div><div className="font-semibold">{flavor.sugar}g</div><div className="text-xs text-muted-foreground">sugar</div></div>
            <div><div className="font-semibold">{flavor.fiber}g</div><div className="text-xs text-muted-foreground">fiber</div></div>
          </div>
          <div className="mt-3 flex justify-center">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">🌱 Prebiotic</span>
          </div>
        </div>
      )}
    </article>
  );
}
