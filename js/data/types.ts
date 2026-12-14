// js/data/types.ts

export type Month =
  | "January"
  | "February"
  | "March"
  | "April"
  | "May"
  | "June"
  | "July"
  | "August"
  | "September"
  | "October"
  | "November"
  | "December";

export type CareGuideGroup =
  "houseplants" | "succulents-cacti" | "tropical" | "outdoor";

// The shop page's three categories. A product's category comes from its kind
// (categoryOfKind in products.ts), never from a field of its own.
export type CategoryId = "houseplants" | "pots" | "soil";

export interface Category {
  title: string;
  intro: string;
}

export interface CareGuide {
  title: string;
  light: string;
  water: string;
  watchOutFor: string;
}

// When is it sold?
export type Season =
  { seasonal: false } | { seasonal: true; months: [Month, ...Month[]] };

// How many can exist?
export type Stock =
  | { type: "restocked"; status: "selling"; count: number }
  | { type: "restocked"; status: "noLongerStocked" }
  | { type: "oneOff"; status: "inStock" | "sold" };

interface ProductBase {
  id: string; // lower case with hyphens; the photo is images/products/<id>.jpg
  name: string;
  price: number; // cedis, above 0, no symbol; the page formats it
  description: string;
  image: string;
  alt: string; // always comes with the image
  season: Season;
  stock: Stock;
}

export interface Plant extends ProductBase {
  kind: "plant";
  careLevel: "easy" | "particular";
  careGuideGroup?: CareGuideGroup; // missing means "no guide written yet"
}

export interface Pot extends ProductBase {
  kind: "pot";
  widthCm: number;
  material: string; // free text, never empty
  colour?: string;
}

export interface Soil extends ProductBase {
  kind: "soil";
  amount: { value: number; unit: "kg" | "L" };
}

export interface Accessory extends ProductBase {
  kind: "accessory";
}

export type Product = Plant | Pot | Soil | Accessory;
