import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { FLAVORS } from "@/lib/flavors";
import { Field, btnPrimary } from "@/components/Field";

export const Route = createFileRoute("/_authenticated/_business/samples")({
  head: () => ({ meta: [{ title: "Request free samples — FizzBox" }, { name: "robots", content: "noindex" }] }),
  component: Samples,
});

const schema = z.object({
  company_name: z.string().trim().min(1, "Required").max(200),
  address: z.string().trim().min(1, "Required").max(500),
  flavors: z.array(z.string()).min(1, "Pick at least one flavor"),
  message: z.string().trim().max(1000),
});

function Samples() {
  const [form, setForm] = useState({ company_name: "", address: "", flavors: [] as string[], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[String(i.path[0])] = i.message;
      return setErrors(errs);
    }
    setErrors({}); setBusy(true);
    const { error } = await supabase.from("sample_requests").insert(r.data);
    setBusy(false);
    if (error) return toast.error("Couldn't send your request. Please try again.");
    toast.success("Sample request sent! We'll be in touch soon.");
    setSent(true);
  }

  if (sent) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-5xl">🎁</div>
      <h1 className="mt-3 font-display text-3xl font-bold">Samples are on their way!</h1>
      <p className="mt-2 text-muted-foreground">Thanks — our team will contact you shortly.</p>
    </div>
  );

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-4 py-12" noValidate>
      <h1 className="font-display text-4xl font-bold">Request free samples</h1>
      <Field label="Company name" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} error={errors["company_name"]} />
      <Field label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} error={errors["address"]} />
      <fieldset>
        <legend className="text-sm font-semibold">Preferred flavors</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FLAVORS.map((f) => {
            const on = form.flavors.includes(f.id);
            return (
              <button type="button" key={f.id} aria-pressed={on}
                onClick={() => setForm({ ...form, flavors: on ? form.flavors.filter((x) => x !== f.id) : [...form.flavors, f.id] })}
                className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${on ? "border-primary bg-accent" : "bg-card"}`}>{f.name}</button>
            );
          })}
        </div>
        {errors["flavors"] && <span className="mt-1 block text-sm text-destructive">{errors["flavors"]}</span>}
      </fieldset>
      <label className="block">
        <span className="text-sm font-semibold">Message</span>
        <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1 w-full rounded-xl border bg-card px-3 py-2.5" />
      </label>
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Sending…" : "Request samples"}</button>
    </form>
  );
}
