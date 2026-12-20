// What Ama sells, in the shape agreed in docs/ee05-shared-contract.md.
//
// PLACEHOLDER DATA: these items, descriptions, prices and stock are examples
// until Ama sends her real stock list. The "From GH₵" price on each home page
// card is worked out from them (js/from-prices.ts), so it follows any change here.
//
// The sample data includes one of each state the page can show (contract
// section 6), so every label can be seen and reviewed:
// - in season now:        peace lily (November to January)
// - out of season:        spider plant (March to May): "Back in March"
// - one-off in stock:     monstera (a plant) and large terracotta planter (a pot)
// - one-off, sold:        green ceramic pot (hidden, kept for Ama's records)
// - out of stock:         watering can (count 0, stays visible)
// - no longer stocked:    hand trowel (hidden, kept for Ama's records)
//
// To add an item: copy one entry of the same kind, give it a new id and change
// the details. Sizes and amounts live in their own fields (widthCm, amount), not
// in the name, so the page shows them from one place.
import type { Category, CategoryId, Product } from "./types";

// The shop page's three categories, each with its title and intro
export const categories: Record<CategoryId, Category> = {
  houseplants: {
    title: "Houseplants",
    intro:
      "Easy-going plants that do well indoors in Accra. Not sure which one suits your space? Ask Ama.",
  },
  pots: {
    title: "Pots & Planters",
    intro:
      "Terracotta and ceramic pots in different sizes. Every pot has a drainage hole, so roots never sit in water.",
  },
  soil: {
    title: "Soil & Accessories",
    intro:
      "Everything you need to pot, water and look after your plants at home.",
  },
};

// Which category each kind of product is shown in. Soil and accessories share
// one. A Record over every kind, so a new kind does not compile until it has a
// category, and no product can quietly fall out of the shop.
export const categoryOfKind: Record<Product["kind"], CategoryId> = {
  plant: "houseplants",
  pot: "pots",
  soil: "soil",
  accessory: "soil",
};

export const products = [
  // Plants
  {
    id: "pothos",
    kind: "plant",
    name: "Golden pothos",
    price: 25,
    description:
      "A trailing plant with heart-shaped green and yellow leaves. Happy in low light and forgiving if you forget to water.",
    image: "images/products/pothos.jpg",
    alt: "A golden pothos with heart-shaped green and yellow leaves trailing over the edge of its pot",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 6 },
    careLevel: "easy",
    careGuideGroup: "houseplants",
  },
  {
    id: "spider-plant",
    kind: "plant",
    name: "Spider plant",
    price: 30,
    description:
      "Arching green and white striped leaves, with small baby plants that can be potted up to share.",
    image: "images/products/spider-plant.jpg",
    alt: "A spider plant with long arching green and white striped leaves and small baby plants hanging down",
    season: { seasonal: true, months: ["March", "April", "May"] },
    stock: { type: "restocked", status: "selling", count: 0 },
    careLevel: "easy",
    careGuideGroup: "houseplants",
  },
  {
    id: "snake-plant",
    kind: "plant",
    name: "Snake plant",
    price: 40,
    description:
      "Tall, upright leaves that cope with dry air and very little water. A good first plant.",
    image: "images/products/snake-plant.jpg",
    alt: "A snake plant with tall, upright dark green leaves edged in yellow",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 4 },
    careLevel: "easy",
    careGuideGroup: "succulents-cacti",
  },
  {
    id: "peace-lily",
    kind: "plant",
    name: "Peace lily",
    price: 55,
    description:
      "Glossy dark leaves and white flowers. It droops when thirsty and perks up soon after watering.",
    image: "images/products/peace-lily.jpg",
    alt: "A peace lily with glossy dark green leaves and two white flowers",
    season: { seasonal: true, months: ["November", "December", "January"] },
    stock: { type: "restocked", status: "selling", count: 3 },
    careLevel: "particular",
    careGuideGroup: "tropical",
  },
  {
    id: "monstera",
    kind: "plant",
    name: "Monstera",
    price: 90,
    description:
      "A single large, mature plant with natural splits and holes in its leaves. Likes bright light out of direct sun, and room to grow.",
    image: "images/products/monstera.jpg",
    alt: "A monstera with large, glossy split leaves",
    season: { seasonal: false },
    stock: { type: "oneOff", status: "inStock" },
    careLevel: "particular",
    careGuideGroup: "tropical",
  },

  // Pots
  {
    id: "terracotta-pot-small",
    kind: "pot",
    name: "Small terracotta pot",
    price: 15,
    description:
      "A classic clay pot with a saucer. Clay lets the soil breathe, which suits plants that dislike wet roots.",
    image: "images/products/terracotta-pot-small.jpg",
    alt: "A small plain terracotta pot standing on a matching saucer",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 12 },
    widthCm: 12,
    material: "terracotta",
  },
  {
    id: "moss-green-pot-medium",
    kind: "pot",
    name: "Medium moss green pot",
    price: 30,
    description:
      "A matte moss green pot with a matching saucer, sized for a snake plant or a peace lily.",
    image: "images/products/moss-green-pot-medium.jpg",
    alt: "A medium matte moss green pot standing on a matching saucer",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 5 },
    widthCm: 18,
    material: "clay",
    colour: "moss green",
  },
  {
    id: "ceramic-pot-cream",
    kind: "pot",
    name: "Cream ceramic pot",
    price: 45,
    description:
      "A glazed pot in soft cream, for plants on display in a living room or office.",
    image: "images/products/ceramic-pot-cream.jpg",
    alt: "A round cream glazed ceramic pot",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 4 },
    widthCm: 15,
    material: "glazed ceramic",
    colour: "cream",
  },
  {
    id: "ceramic-pot-green",
    kind: "pot",
    name: "Green ceramic pot",
    price: 45,
    description:
      "The same glazed pot in deep green, which goes well with leafy plants.",
    image: "images/products/ceramic-pot-green.jpg",
    alt: "A round deep green glazed ceramic pot",
    season: { seasonal: false },
    stock: { type: "oneOff", status: "sold" },
    widthCm: 15,
    material: "glazed ceramic",
    colour: "deep green",
  },
  {
    id: "terracotta-planter-large",
    kind: "pot",
    name: "Large terracotta planter",
    price: 80,
    description:
      "A wide, heavy planter for a monstera or a balcony plant. Heavy enough not to tip over.",
    image: "images/products/terracotta-planter-large.jpg",
    alt: "A large, wide terracotta planter",
    season: { seasonal: false },
    stock: { type: "oneOff", status: "inStock" },
    widthCm: 30,
    material: "terracotta",
  },

  // Soil
  {
    id: "cactus-mix",
    kind: "soil",
    name: "Cactus and succulent mix",
    price: 25,
    description:
      "A gritty, fast-draining mix for cacti, succulents and snake plants.",
    image: "images/products/cactus-mix.jpg",
    alt: "A small bag of gritty cactus and succulent soil mix",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 10 },
    amount: { value: 3, unit: "kg" },
  },
  {
    id: "potting-soil",
    kind: "soil",
    name: "Potting soil",
    price: 30,
    description:
      "An all-purpose mix for most houseplants. Holds water without getting soggy.",
    image: "images/products/potting-soil.jpg",
    alt: "A bag of dark potting soil",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 8 },
    amount: { value: 5, unit: "kg" },
  },

  // Accessories
  {
    id: "gardening-gloves",
    kind: "accessory",
    name: "Gardening gloves",
    price: 10,
    description:
      "Washable cotton gloves with grip on the palms, for repotting without the mess.",
    image: "images/products/gardening-gloves.jpg",
    alt: "A pair of green cotton gardening gloves with grip on the palms",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 15 },
  },
  {
    id: "hand-trowel",
    kind: "accessory",
    name: "Hand trowel",
    price: 20,
    description:
      "A small metal trowel with a wooden handle, for filling pots and moving soil.",
    image: "images/products/hand-trowel.jpg",
    alt: "A small metal hand trowel with a wooden handle",
    season: { seasonal: false },
    stock: { type: "restocked", status: "noLongerStocked" },
  },
  {
    id: "watering-can",
    kind: "accessory",
    name: "Watering can (2 litres)",
    price: 45,
    description:
      "A long, narrow spout to water the soil, not the leaves, and reach plants at the back of a shelf.",
    image: "images/products/watering-can.jpg",
    alt: "A green metal watering can with a long, narrow spout",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 0 },
  },
] satisfies Product[];
