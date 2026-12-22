// Small made-up products for the tests, one builder per kind. Each starts as a
// valid, year-round product in stock; a test changes only what it is about.
import type { Accessory, Plant, Pot, Soil } from "./data/types.ts";

const base = (id: string, price: number) => ({
  id,
  name: id,
  price,
  description: `About ${id}`,
  image: `images/products/${id}.jpg`,
  alt: `A photo of ${id}`,
  season: { seasonal: false } as const,
  stock: { type: "restocked", status: "selling", count: 3 } as const,
});

export function plant(
  id: string,
  price = 30,
  extra: Partial<Plant> = {},
): Plant {
  return { ...base(id, price), kind: "plant", careLevel: "easy", ...extra };
}

export function pot(id: string, price = 30, extra: Partial<Pot> = {}): Pot {
  return {
    ...base(id, price),
    kind: "pot",
    widthCm: 15,
    material: "clay",
    ...extra,
  };
}

export function soil(id: string, price = 30, extra: Partial<Soil> = {}): Soil {
  return {
    ...base(id, price),
    kind: "soil",
    amount: { value: 5, unit: "kg" },
    ...extra,
  };
}

export function accessory(
  id: string,
  price = 30,
  extra: Partial<Accessory> = {},
): Accessory {
  return { ...base(id, price), kind: "accessory", ...extra };
}
