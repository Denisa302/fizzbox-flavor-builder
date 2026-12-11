import { createFileRoute, Link } from "@tanstack/react-router";
import { FlavorCard } from "@/components/FlavorCard";
import { FLAVORS } from "@/lib/flavors";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop flavors — FizzBox" },
      { name: "description", content: "Six prebiotic soda flavors at €2.50 per can." },
      { property: "og:title", content: "Shop flavors — FizzBox" },
      { property: "og:description", content: "Six prebiotic soda flavors at €2.50 per can." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

function Shop() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Our flavors</h1>
      <p className="mt-2 text-muted-foreground">Six bubbly blends, each packed with prebiotic fiber.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FLAVORS.map((f) => <FlavorCard key={f.id} flavor={f} />)}
      </div>
      <div className="mt-10 text-center">
        <Link to="/build" className="inline-block rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-soft">Build your box</Link>
      </div>
    </div>
  );
}
