import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Instagram, Facebook, Twitter, Mail, MapPin } from "lucide-react";
import { useBox } from "@/lib/box";
import { useAuth } from "@/hooks/use-auth";
import { boxCount } from "@/lib/flavors";

type NavLink = { to: "/" | "/shop" | "/build" | "/account" | "/wholesale" | "/samples" | "/business-account"; label: string };

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { items, size } = useBox();
  const { user, type, signOut } = useAuth();
  const count = boxCount(items);
  const links: NavLink[] =
    type === "business"
      ? [{ to: "/", label: "Home" }, { to: "/shop", label: "Shop" }, { to: "/wholesale", label: "Wholesale" }, { to: "/samples", label: "Samples" }, { to: "/business-account", label: "Business account" }]
      : [{ to: "/", label: "Home" }, { to: "/shop", label: "Shop" }, { to: "/build", label: "Build your box" }, ...(user ? [{ to: "/account" as const, label: "My account" }] : [])];
  const boxBtn = type !== "business";
  const close = () => setOpen(false);
  const authBtn = user
    ? <button onClick={() => { close(); void signOut(); }} className="rounded-xl px-3 py-2 text-left font-medium text-muted-foreground hover:text-foreground">Log out</button>
    : <Link to="/auth" onClick={close} className="rounded-xl px-3 py-2 font-medium text-muted-foreground hover:text-foreground">Log in</Link>;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="font-display text-2xl font-bold text-primary">Fizz<span className="text-foreground">Box</span></Link>
        <div className="hidden items-center gap-5 md:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="font-medium text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>{l.label}</Link>
          ))}
          {authBtn}
          {boxBtn && <Link to="/summary" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">My box {count}/{size}</Link>}
        </div>
        <button className="md:hidden" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="flex flex-col gap-1 border-t px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={close} className="rounded-xl px-3 py-2 font-medium hover:bg-muted">{l.label}</Link>
          ))}
          {authBtn}
          {boxBtn && <Link to="/summary" onClick={close} className="rounded-xl bg-primary px-3 py-2 font-semibold text-primary-foreground">My box {count}/{size}</Link>}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="font-display text-2xl font-bold text-primary">Fizz<span className="text-foreground">Box</span></div>
          <p className="mt-2 text-sm text-muted-foreground">Prebiotic soda that's kind to your gut and fun for your taste buds.</p>
        </div>
        <div className="space-y-2 text-sm">
          <h4 className="font-display font-semibold">Contact</h4>
          <p className="flex items-center gap-2"><Mail className="size-4 shrink-0" /> hello@fizzbox.eu</p>
          <p className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> Stockholm, Sweden</p>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold">Follow us</h4>
          <div className="mt-3 flex gap-3">
            {[{ I: Instagram, l: "Instagram" }, { I: Facebook, l: "Facebook" }, { I: Twitter, l: "Twitter" }].map(({ I, l }) => (
              <a key={l} href="#" aria-label={l} className="flex size-10 items-center justify-center rounded-full bg-card text-foreground shadow-soft hover:bg-accent"><I className="size-5" /></a>
            ))}
          </div>
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-muted-foreground">© 2026 FizzBox. Stay bubbly.</p>
    </footer>
  );
}

export function EmptyState({ emoji, title, text, children }: { emoji: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed bg-card p-10 text-center">
      <div className="text-5xl">{emoji}</div>
      <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 text-muted-foreground">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
