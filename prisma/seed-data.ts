/**
 * Seed data arrays for development database.
 * Separated from seed.ts to keep each file under 300 lines.
 */

export const CATEGORIES = [
  { name: "Clothing", slug: "clothing", description: "Apparel and fashion items", image: "https://picsum.photos/seed/cat-clothing/600/400" },
  { name: "Electronics", slug: "electronics", description: "Gadgets and tech accessories", image: "https://picsum.photos/seed/cat-electronics/600/400" },
  { name: "Accessories", slug: "accessories", description: "Bags, wallets, and more", image: "https://picsum.photos/seed/cat-accessories/600/400" },
  { name: "Home & Living", slug: "home-living", description: "Decor and everyday essentials", image: "https://picsum.photos/seed/cat-home/600/400" },
  { name: "Sports", slug: "sports", description: "Athletic gear and equipment", image: "https://picsum.photos/seed/cat-sports/600/400" },
] as const;

function img(seed: string) {
  return `https://picsum.photos/seed/${seed}/800/800`;
}

interface ISeedProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  categorySlug: string;
  stock: number;
  variants: { name: string; value: string; price: number; stock: number }[];
  images: { url: string; alt: string; position: number; isPrimary: boolean }[];
}

export const PRODUCTS: ISeedProduct[] = [
  {
    name: "Classic T-Shirt",
    slug: "classic-t-shirt",
    description: "A comfortable everyday cotton t-shirt with a relaxed fit. Perfect for casual wear or layering.",
    price: 2500,
    categorySlug: "clothing",
    stock: 120,
    variants: [
      { name: "Size", value: "S", price: 2500, stock: 30 },
      { name: "Size", value: "M", price: 2500, stock: 40 },
      { name: "Size", value: "L", price: 2500, stock: 30 },
      { name: "Size", value: "XL", price: 2500, stock: 20 },
      { name: "Color", value: "Black", price: 2500, stock: 50 },
      { name: "Color", value: "White", price: 2500, stock: 40 },
      { name: "Color", value: "Navy", price: 2700, stock: 30 },
    ],
    images: [
      { url: img("tshirt-1"), alt: "Classic T-Shirt front view", position: 0, isPrimary: true },
      { url: img("tshirt-2"), alt: "Classic T-Shirt back view", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Wireless Headphones",
    slug: "wireless-headphones",
    description: "Premium over-ear wireless headphones with active noise cancellation and 30-hour battery life.",
    price: 7999,
    categorySlug: "electronics",
    stock: 45,
    variants: [
      { name: "Color", value: "Black", price: 7999, stock: 20 },
      { name: "Color", value: "Silver", price: 7999, stock: 15 },
      { name: "Color", value: "Blue", price: 8499, stock: 10 },
    ],
    images: [
      { url: img("headphones-1"), alt: "Wireless Headphones front", position: 0, isPrimary: true },
      { url: img("headphones-2"), alt: "Wireless Headphones side", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Leather Wallet",
    slug: "leather-wallet",
    description: "Handcrafted genuine leather bifold wallet with RFID protection and multiple card slots.",
    price: 3999,
    categorySlug: "accessories",
    stock: 60,
    variants: [
      { name: "Color", value: "Brown", price: 3999, stock: 35 },
      { name: "Color", value: "Black", price: 3999, stock: 25 },
    ],
    images: [
      { url: img("wallet-1"), alt: "Leather Wallet open", position: 0, isPrimary: true },
      { url: img("wallet-2"), alt: "Leather Wallet closed", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Running Shoes",
    slug: "running-shoes",
    description: "Lightweight performance running shoes with responsive cushioning and breathable mesh upper.",
    price: 8999,
    categorySlug: "sports",
    stock: 80,
    variants: [
      { name: "Size", value: "8", price: 8999, stock: 15 },
      { name: "Size", value: "9", price: 8999, stock: 25 },
      { name: "Size", value: "10", price: 8999, stock: 25 },
      { name: "Size", value: "11", price: 9499, stock: 15 },
      { name: "Color", value: "White", price: 8999, stock: 40 },
      { name: "Color", value: "Black", price: 8999, stock: 40 },
    ],
    images: [
      { url: img("shoes-1"), alt: "Running Shoes side view", position: 0, isPrimary: true },
      { url: img("shoes-2"), alt: "Running Shoes top view", position: 1, isPrimary: false },
      { url: img("shoes-3"), alt: "Running Shoes sole", position: 2, isPrimary: false },
    ],
  },
  {
    name: "Desk Lamp",
    slug: "desk-lamp",
    description: "Modern adjustable LED desk lamp with touch dimmer and USB charging port. Three color temperatures.",
    price: 3499,
    categorySlug: "home-living",
    stock: 40,
    variants: [
      { name: "Color", value: "White", price: 3499, stock: 15 },
      { name: "Color", value: "Black", price: 3499, stock: 15 },
      { name: "Color", value: "Brass", price: 3999, stock: 10 },
    ],
    images: [
      { url: img("lamp-1"), alt: "Desk Lamp on desk", position: 0, isPrimary: true },
      { url: img("lamp-2"), alt: "Desk Lamp detail", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Canvas Backpack",
    slug: "canvas-backpack",
    description: "Durable waxed canvas backpack with padded laptop compartment and water-resistant coating.",
    price: 5499,
    categorySlug: "accessories",
    stock: 35,
    variants: [
      { name: "Size", value: "Regular", price: 5499, stock: 20 },
      { name: "Size", value: "Large", price: 6499, stock: 15 },
      { name: "Color", value: "Olive", price: 5499, stock: 12 },
      { name: "Color", value: "Navy", price: 5499, stock: 12 },
      { name: "Color", value: "Black", price: 5499, stock: 11 },
    ],
    images: [
      { url: img("backpack-1"), alt: "Canvas Backpack front", position: 0, isPrimary: true },
      { url: img("backpack-2"), alt: "Canvas Backpack interior", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Yoga Mat",
    slug: "yoga-mat",
    description: "Extra thick non-slip yoga mat with alignment lines. Eco-friendly TPE material, 6mm cushion.",
    price: 2999,
    categorySlug: "sports",
    stock: 50,
    variants: [
      { name: "Color", value: "Purple", price: 2999, stock: 20 },
      { name: "Color", value: "Blue", price: 2999, stock: 20 },
      { name: "Color", value: "Black", price: 2999, stock: 10 },
    ],
    images: [
      { url: img("yogamat-1"), alt: "Yoga Mat rolled", position: 0, isPrimary: true },
      { url: img("yogamat-2"), alt: "Yoga Mat in use", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Smart Watch",
    slug: "smart-watch",
    description: "Feature-packed smartwatch with heart rate monitor, GPS, and 5-day battery life. Water resistant to 50m.",
    price: 19999,
    categorySlug: "electronics",
    stock: 30,
    variants: [
      { name: "Size", value: "40mm", price: 19999, stock: 15 },
      { name: "Size", value: "44mm", price: 21999, stock: 15 },
      { name: "Color", value: "Silver", price: 19999, stock: 10 },
      { name: "Color", value: "Black", price: 19999, stock: 10 },
      { name: "Color", value: "Rose Gold", price: 21999, stock: 0 },
    ],
    images: [
      { url: img("watch-1"), alt: "Smart Watch face", position: 0, isPrimary: true },
      { url: img("watch-2"), alt: "Smart Watch on wrist", position: 1, isPrimary: false },
      { url: img("watch-3"), alt: "Smart Watch bands", position: 2, isPrimary: false },
    ],
  },
  {
    name: "Cotton Hoodie",
    slug: "cotton-hoodie",
    description: "Heavyweight cotton-blend hoodie with kangaroo pocket and drawstring hood. Warm and cozy.",
    price: 4500,
    categorySlug: "clothing",
    stock: 70,
    variants: [
      { name: "Size", value: "S", price: 4500, stock: 15 },
      { name: "Size", value: "M", price: 4500, stock: 25 },
      { name: "Size", value: "L", price: 4500, stock: 20 },
      { name: "Size", value: "XL", price: 4500, stock: 10 },
      { name: "Color", value: "Gray", price: 4500, stock: 30 },
      { name: "Color", value: "Black", price: 4500, stock: 25 },
      { name: "Color", value: "Navy", price: 4500, stock: 15 },
    ],
    images: [
      { url: img("hoodie-1"), alt: "Cotton Hoodie front", position: 0, isPrimary: true },
      { url: img("hoodie-2"), alt: "Cotton Hoodie back", position: 1, isPrimary: false },
    ],
  },
  {
    name: "Ceramic Mug",
    slug: "ceramic-mug",
    description: "Hand-glazed ceramic mug with comfortable handle. Microwave and dishwasher safe. 12oz capacity.",
    price: 1499,
    categorySlug: "home-living",
    stock: 100,
    variants: [
      { name: "Color", value: "White", price: 1499, stock: 40 },
      { name: "Color", value: "Blue", price: 1499, stock: 30 },
      { name: "Color", value: "Green", price: 1499, stock: 30 },
    ],
    images: [
      { url: img("mug-1"), alt: "Ceramic Mug front", position: 0, isPrimary: true },
      { url: img("mug-2"), alt: "Ceramic Mug detail", position: 1, isPrimary: false },
    ],
  },
];

export const SHIPPING_METHODS = [
  {
    name: "Standard Delivery",
    description: "Delivered in 5-7 business days",
    type: "DELIVERY" as const,
    price: 500,
    freeAbove: 5000,
    estimatedDays: "5-7 days",
    position: 0,
  },
  {
    name: "Express Delivery",
    description: "Delivered in 1-2 business days",
    type: "DELIVERY" as const,
    price: 1200,
    freeAbove: null,
    estimatedDays: "1-2 days",
    position: 1,
  },
  {
    name: "Store Pickup",
    description: "Pick up from our location",
    type: "PICKUP" as const,
    price: 0,
    freeAbove: null,
    estimatedDays: null,
    pickupAddress: "123 Main St, Downtown",
    pickupInstructions: "Ask at the counter. Available Mon-Sat 9am-6pm.",
    position: 2,
  },
];

export const STORE_SETTINGS = [
  { key: "taxRate", value: "0" },
  { key: "taxEnabled", value: "false" },
  { key: "orderPrefix", value: "ORD" },
  { key: "minOrderAmount", value: "0" },
];
