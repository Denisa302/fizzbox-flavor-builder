import { createFileRoute, Link } from "@tanstack/react-router";
import { SodaCan } from "@/components/SodaCan";
import { FlavorCard } from "@/components/FlavorCard";
import { FLAVORS } from "@/lib/flavors";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FizzBox — Soda that loves your gut" },
      { name: "description", content: "Prebiotic soda in six pastel flavors. Build your own 12 or 24 can box." },
      { property: "og:title", content: "FizzBox — Soda that loves your gut" },
      { property: "og:description", content: "Prebiotic soda in six pastel flavors. Build your own box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const featured = FLAVORS.slice(0, 3);
  return (
    <div>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <span className="rounded-full bg-card px-3 py-1 text-sm font-semibold text-primary shadow-soft">🌱 Prebiotic · Low sugar</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">Soda that loves your gut</h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">All the fizz you crave, with plant-based fiber your belly will thank you for.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/build" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft hover:opacity-90">Build your box</Link>
              <Link to="/shop" className="rounded-full bg-card px-6 py-3 font-semibold shadow-soft hover:bg-muted">See flavors</Link>
            </div>
          </div>
          <div className="flex items-end justify-center gap-2 sm:gap-4">
            {FLAVORS.slice(0, 4).map((f, i) => (
              <SodaCan key={f.id} colorVar={f.colorVar} label={f.name} className={`w-auto animate-float ${i === 3 ? "hidden sm:block" : ""} ${i % 2 ? "h-36 sm:h-56" : "h-44 sm:h-64"}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-display text-3xl font-bold">Our story</h2>
        <p className="mt-4 text-lg text-muted-foreground">FizzBox started in a tiny kitchen with one question: why can't soda be good for you? We blended real fruit, botanicals and prebiotic fiber into bubbly cans with a fraction of the sugar. Same joy, happier gut.</p>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold">Fan favorites</h2>
          <Link to="/shop" className="font-semibold text-primary">All flavors →</Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((f) => <FlavorCard key={f.id} flavor={f} showNutrition={false} />)}
        </div>
        <div className="mt-10 text-center">
          <Link to="/build" className="inline-block rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-soft hover:opacity-90">Build your box</Link>
        </div>
      </section>
    </div>
  );
}
