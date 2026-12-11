import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { fetchAccountType, safeRedirect } from "@/lib/auth";
import { Field, btnPrimary } from "@/components/Field";

const COMPANY_TYPES = ["cafe", "gym", "shop", "restaurant"] as const;

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string; mode?: "signup" } => {
    const out: { redirect?: string; mode?: "signup" } = {};
    const r = safeRedirect(s["redirect"]);
    if (r) out.redirect = r;
    if (s["mode"] === "signup") out.mode = "signup";
    return out;
  },
  head: () => ({
    meta: [
      { title: "Log in or sign up — FizzBox" },
      { name: "description", content: "Log in or create your FizzBox account." },
      { property: "og:title", content: "Log in or sign up — FizzBox" },
      { property: "og:description", content: "Log in or create your FizzBox account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const signupSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(72),
  type: z.enum(["customer", "business"]),
  companyName: z.string().trim().max(200),
  companyType: z.string(),
}).superRefine((v, ctx) => {
  if (v.type === "business") {
    if (!v.companyName) ctx.addIssue({ code: "custom", path: ["companyName"], message: "Company name is required" });
    if (!COMPANY_TYPES.includes(v.companyType as (typeof COMPANY_TYPES)[number]))
      ctx.addIssue({ code: "custom", path: ["companyType"], message: "Pick a company type" });
  }
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">(search.mode === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [type, setType] = useState<"customer" | "business">("customer");
  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setMessage(null);
    setBusy(true);
    try {
      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return setErrors({ form: error.message });
        const t = await fetchAccountType(data.user.id);
        const fallback = t === "business" ? "/business-account" : "/account";
        await navigate({ to: search.redirect ?? fallback });
      } else {
        const parsed = signupSchema.safeParse({ email, password, type, companyName, companyType });
        if (!parsed.success) {
          const errs: Record<string, string> = {};
          for (const i of parsed.error.issues) errs[String(i.path[0])] = i.message;
          return setErrors(errs);
        }
        const v = parsed.data;
        const { data, error } = await supabase.auth.signUp({
          email: v.email,
          password: v.password,
          options: {
            emailRedirectTo: window.location.origin + (search.redirect ?? ""),
            data: v.type === "business"
              ? { account_type: "business", company_name: v.companyName, company_type: v.companyType }
              : { account_type: "customer" },
          },
        });
        if (error) return setErrors({ form: error.message });
        if (data.session) await navigate({ to: search.redirect ?? (v.type === "business" ? "/business-account" : "/account") });
        else setMessage("Almost there! Check your email and click the link to confirm your account, then log in.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border bg-card p-6 shadow-soft">
        <div className="grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setErrors({}); setMessage(null); }}
              className={`rounded-full py-2 font-semibold ${mode === m ? "bg-card shadow-soft" : "text-muted-foreground"}`}>
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>
        {search.redirect && <p className="mt-4 rounded-2xl bg-accent p-3 text-sm text-accent-foreground">Log in to check out — your box is saved.</p>}
        {message ? (
          <div className="mt-6 text-center">
            <div className="text-4xl">📬</div>
            <p className="mt-2">{message}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === "signup" && (
              <fieldset>
                <legend className="text-sm font-semibold">I am a…</legend>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {(["customer", "business"] as const).map((t) => (
                    <button type="button" key={t} aria-pressed={type === t} onClick={() => setType(t)}
                      className={`rounded-2xl border-2 p-3 font-semibold ${type === t ? "border-primary bg-accent" : "bg-card"}`}>
                      {t === "customer" ? "🥤 Customer" : "🏪 Business"}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors["email"]} />
            <Field label="Password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} error={errors["password"]} />
            {mode === "signup" && type === "business" && (
              <>
                <Field label="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} error={errors["companyName"]} />
                <label className="block">
                  <span className="text-sm font-semibold">Company type</span>
                  <select value={companyType} onChange={(e) => setCompanyType(e.target.value)} className="mt-1 w-full rounded-xl border bg-card px-3 py-2.5">
                    <option value="">Choose…</option>
                    {COMPANY_TYPES.map((c) => <option key={c} value={c}>{c[0]?.toUpperCase() + c.slice(1)}</option>)}
                  </select>
                  {errors["companyType"] && <span className="mt-1 block text-sm text-destructive">{errors["companyType"]}</span>}
                </label>
              </>
            )}
            {errors["form"] && <p className="text-sm text-destructive">{errors["form"]}</p>}
            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
              {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-muted-foreground"><Link to="/" className="underline">Back to home</Link></p>
      </div>
    </div>
  );
}
