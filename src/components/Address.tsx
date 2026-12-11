import { z } from "zod";
import { Field } from "./Field";

export const addressSchema = z.object({
  full_name: z.string().trim().min(1, "Required").max(100),
  street: z.string().trim().min(1, "Required").max(200),
  postal_code: z.string().trim().min(2, "Required").max(20),
  city: z.string().trim().min(1, "Required").max(100),
  country: z.string().trim().min(1, "Required").max(100),
});
export type Address = z.infer<typeof addressSchema>;
export const emptyAddress: Address = { full_name: "", street: "", postal_code: "", city: "", country: "Sweden" };

export function validateAddress(a: Address) {
  const r = addressSchema.safeParse(a);
  if (r.success) return { data: r.data, errors: {} as Record<string, string> };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) errors[String(i.path[0])] = i.message;
  return { data: null, errors };
}

export function AddressFields({ value, onChange, errors, nameLabel = "Full name" }: {
  value: Address; onChange: (a: Address) => void; errors: Record<string, string>; nameLabel?: string;
}) {
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2"><Field label={nameLabel} autoComplete="name" value={value.full_name} onChange={set("full_name")} error={errors["full_name"]} /></div>
      <div className="sm:col-span-2"><Field label="Street address" autoComplete="street-address" value={value.street} onChange={set("street")} error={errors["street"]} /></div>
      <Field label="Postal code" autoComplete="postal-code" value={value.postal_code} onChange={set("postal_code")} error={errors["postal_code"]} />
      <Field label="City" autoComplete="address-level2" value={value.city} onChange={set("city")} error={errors["city"]} />
      <div className="sm:col-span-2"><Field label="Country" autoComplete="country-name" value={value.country} onChange={set("country")} error={errors["country"]} /></div>
    </div>
  );
}

export const fakePay = () => new Promise((r) => setTimeout(r, 1200));
