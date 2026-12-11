export const PRICE_PER_CAN = 2.5;

export type Flavor = {
  id: string;
  name: string;
  description: string;
  colorVar: string;
  calories: number;
  sugar: number;
  fiber: number;
};

export const FLAVORS: Flavor[] = [
  { id: "elderflower-lemon", name: "Elderflower Lemon", description: "Floral, zesty and bright like a spring morning.", colorVar: "--flavor-elderflower", calories: 25, sugar: 4, fiber: 6 },
  { id: "raspberry-rose", name: "Raspberry Rose", description: "Juicy raspberries with a soft whisper of rose.", colorVar: "--flavor-raspberry", calories: 30, sugar: 5, fiber: 6 },
  { id: "ginger-lime", name: "Ginger Lime", description: "A gentle ginger kick with fresh lime sparkle.", colorVar: "--flavor-ginger", calories: 20, sugar: 3, fiber: 7 },
  { id: "peach-mango", name: "Peach Mango", description: "Sunny, tropical and smooth as a summer day.", colorVar: "--flavor-peach", calories: 35, sugar: 5, fiber: 6 },
  { id: "cola-classic", name: "Cola Classic", description: "The cola you love, with way less sugar.", colorVar: "--flavor-cola", calories: 30, sugar: 5, fiber: 5 },
  { id: "blueberry-mint", name: "Blueberry Mint", description: "Sweet blueberries cooled with garden mint.", colorVar: "--flavor-blueberry", calories: 25, sugar: 4, fiber: 6 },
];

export const formatEuro = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n);

export type BoxSize = 12 | 24;

export function boxCount(items: Record<string, number>) {
  return Object.values(items).reduce((a, b) => a + b, 0);
}

/** Returns new items with one more can, or the same items when the box is full. */
export function addCan(items: Record<string, number>, id: string, size: BoxSize) {
  if (boxCount(items) >= size) return items;
  return { ...items, [id]: (items[id] ?? 0) + 1 };
}

export function removeCan(items: Record<string, number>, id: string) {
  const cur = items[id] ?? 0;
  if (cur <= 0) return items;
  const next = { ...items, [id]: cur - 1 };
  if (next[id] === 0) delete next[id];
  return next;
}

/** Shrinking the box drops cans from the end until it fits. */
export function fitToSize(items: Record<string, number>, size: BoxSize) {
  let next = { ...items };
  const ids = FLAVORS.map((f) => f.id).reverse();
  while (boxCount(next) > size) {
    const id = ids.find((i) => (next[i] ?? 0) > 0);
    if (!id) break;
    next = removeCan(next, id);
  }
  return next;
}

export const SUBSCRIPTION_DISCOUNT = 0.15;
export const WHOLESALE_CASES = [
  { size: 24, discount: 0.1 },
  { size: 48, discount: 0.15 },
  { size: 96, discount: 0.2 },
] as const;
export type CaseSize = (typeof WHOLESALE_CASES)[number]["size"];

const round2 = (n: number) => Math.round(n * 100) / 100;
export const oncePrice = (cans: number) => round2(cans * PRICE_PER_CAN);
export const subscriptionPrice = (cans: number) => round2(cans * PRICE_PER_CAN * (1 - SUBSCRIPTION_DISCOUNT));
export function casePrice(size: CaseSize) {
  const c = WHOLESALE_CASES.find((x) => x.size === size);
  return round2(size * PRICE_PER_CAN * (1 - (c?.discount ?? 0)));
}

export const flavorName = (id: string) => FLAVORS.find((f) => f.id === id)?.name ?? id;
