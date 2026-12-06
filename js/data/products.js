// What Ama sells, used by the shop page (feature 3).
//
// PLACEHOLDER DATA: these items, descriptions and prices are examples until
// Ama confirms her real stock. The lowest price in each category matches the
// "From GH₵" price on the home page cards (25, 15 and 10).
//
// To add an item: copy one entry, give it a new id and change the details.
// - id: lower case with hyphens; the photo must be images/products/<id>.jpg
// - category: "houseplants", "pots" or "soil"
// - price: a number in cedis (GH₵), with no symbol; the page formats it
// - alt: describes the photo for people who cannot see it

export const categories = {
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

export const products = [
  // Houseplants
  {
    id: "pothos",
    category: "houseplants",
    name: "Golden pothos",
    price: 25,
    description:
      "A trailing plant with heart-shaped green and yellow leaves. Happy in low light and forgiving if you forget to water.",
    image: "images/products/pothos.jpg",
    alt: "A golden pothos with heart-shaped green and yellow leaves trailing over the edge of its pot",
  },
  {
    id: "spider-plant",
    category: "houseplants",
    name: "Spider plant",
    price: 30,
    description:
      "Arching green and white striped leaves, with small baby plants that can be potted up to share.",
    image: "images/products/spider-plant.jpg",
    alt: "A spider plant with long arching green and white striped leaves and small baby plants hanging down",
  },
  {
    id: "snake-plant",
    category: "houseplants",
    name: "Snake plant",
    price: 40,
    description:
      "Tall, upright leaves that cope with dry air and very little water. A good first plant.",
    image: "images/products/snake-plant.jpg",
    alt: "A snake plant with tall, upright dark green leaves edged in yellow",
  },
  {
    id: "peace-lily",
    category: "houseplants",
    name: "Peace lily",
    price: 55,
    description:
      "Glossy dark leaves and white flowers. It droops when thirsty and perks up soon after watering.",
    image: "images/products/peace-lily.jpg",
    alt: "A peace lily with glossy dark green leaves and two white flowers",
  },
  {
    id: "monstera",
    category: "houseplants",
    name: "Monstera",
    price: 90,
    description:
      "Large leaves with natural splits and holes. Likes bright light out of direct sun, and room to grow.",
    image: "images/products/monstera.jpg",
    alt: "A monstera with large, glossy split leaves",
  },

  // Pots & Planters
  {
    id: "terracotta-pot-small",
    category: "pots",
    name: "Small terracotta pot (12 cm)",
    price: 15,
    description:
      "A classic clay pot with a saucer. Clay lets the soil breathe, which suits plants that dislike wet roots.",
    image: "images/products/terracotta-pot-small.jpg",
    alt: "A small plain terracotta pot standing on a matching saucer",
  },
  {
    id: "moss-green-pot-medium",
    category: "pots",
    name: "Medium moss green pot (18 cm)",
    price: 30,
    description:
      "A clay pot with a soft moss green finish, sized for a snake plant or a peace lily. Comes with a saucer.",
    image: "images/products/moss-green-pot-medium.jpg",
    alt: "A medium moss green clay pot standing on a matching saucer",
  },
  {
    id: "ceramic-pot-cream",
    category: "pots",
    name: "Cream ceramic pot (15 cm)",
    price: 45,
    description:
      "A glazed pot in soft cream, for plants on display in a living room or office.",
    image: "images/products/ceramic-pot-cream.jpg",
    alt: "A round cream glazed ceramic pot",
  },
  {
    id: "ceramic-pot-green",
    category: "pots",
    name: "Green ceramic pot (15 cm)",
    price: 45,
    description:
      "The same glazed pot in deep green, which goes well with leafy plants.",
    image: "images/products/ceramic-pot-green.jpg",
    alt: "A round deep green glazed ceramic pot",
  },
  {
    id: "terracotta-planter-large",
    category: "pots",
    name: "Large terracotta planter (30 cm)",
    price: 80,
    description:
      "A wide, heavy planter for a monstera or a balcony plant. Heavy enough not to tip over.",
    image: "images/products/terracotta-planter-large.jpg",
    alt: "A large, wide terracotta planter",
  },

  // Soil & Accessories
  {
    id: "gardening-gloves",
    category: "soil",
    name: "Gardening gloves",
    price: 10,
    description:
      "Washable cotton gloves with grip on the palms, for repotting without the mess.",
    image: "images/products/gardening-gloves.jpg",
    alt: "A pair of green cotton gardening gloves with grip on the palms",
  },
  {
    id: "hand-trowel",
    category: "soil",
    name: "Hand trowel",
    price: 20,
    description:
      "A small metal trowel with a wooden handle, for filling pots and moving soil.",
    image: "images/products/hand-trowel.jpg",
    alt: "A small metal hand trowel with a wooden handle",
  },
  {
    id: "cactus-mix",
    category: "soil",
    name: "Cactus and succulent mix (3 kg)",
    price: 25,
    description:
      "A gritty, fast-draining mix for cacti, succulents and snake plants.",
    image: "images/products/cactus-mix.jpg",
    alt: "A small bag of gritty cactus and succulent soil mix",
  },
  {
    id: "potting-soil",
    category: "soil",
    name: "Potting soil (5 kg)",
    price: 30,
    description:
      "An all-purpose mix for most houseplants. Holds water without getting soggy.",
    image: "images/products/potting-soil.jpg",
    alt: "A bag of dark potting soil",
  },
  {
    id: "watering-can",
    category: "soil",
    name: "Watering can (2 litres)",
    price: 45,
    description:
      "A long, narrow spout to water the soil, not the leaves, and reach plants at the back of a shelf.",
    image: "images/products/watering-can.jpg",
    alt: "A green metal watering can with a long, narrow spout",
  },
];
