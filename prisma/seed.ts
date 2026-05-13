/**
 * Database seed script.
 * Creates demo data for development: admin user, categories, products
 * with variants and images, shipping methods, and store settings.
 *
 * Idempotent: safe to run multiple times.
 * Run: pnpm db:seed
 *
 * Admin login: set SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD in .env (see .env.example),
 * or rely on defaults admin@example.com / admin123.
 */

import "dotenv/config";

import { hash } from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  CATEGORIES,
  PRODUCTS,
  SHIPPING_METHODS,
  STORE_SETTINGS,
} from "./seed-data";

const BCRYPT_ROUNDS = 12;

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function seedAdminUser() {
  const emailRaw = process.env.SEED_ADMIN_EMAIL?.trim() || "admin@example.com";
  const email = emailRaw.toLowerCase();
  const plainPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Admin User";

  const hashedPassword = await hash(plainPassword, BCRYPT_ROUNDS);

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      hashedPassword,
      role: "ADMIN",
    },
    create: {
      email,
      name,
      hashedPassword,
      role: "ADMIN",
    },
  });

  console.log(`  Admin user seeded (${email}, role ADMIN)`);
}

async function seedCategories() {
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, image: cat.image },
      create: cat,
    });
  }

  console.log(`  ${CATEGORIES.length} categories seeded`);
}

async function seedProducts() {
  const categories = await prisma.category.findMany({
    select: { id: true, slug: true },
  });
  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

  for (const product of PRODUCTS) {
    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) {
      console.warn(`  Category "${product.categorySlug}" not found, skipping ${product.name}`);
      continue;
    }

    // Delete existing product and recreate (cascade deletes variants + images)
    await prisma.product.deleteMany({ where: { slug: product.slug } });

    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categoryId,
        isActive: true,
        variants: {
          create: product.variants,
        },
        images: {
          create: product.images,
        },
      },
    });
  }

  console.log(`  ${PRODUCTS.length} products seeded with variants and images`);
}

async function seedShippingMethods() {
  await prisma.shippingMethod.deleteMany();

  for (const method of SHIPPING_METHODS) {
    await prisma.shippingMethod.create({ data: method });
  }

  console.log(`  ${SHIPPING_METHODS.length} shipping methods seeded`);
}

async function seedStoreSettings() {
  for (const setting of STORE_SETTINGS) {
    await prisma.storeSettings.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  console.log(`  ${STORE_SETTINGS.length} store settings seeded`);
}

async function main() {
  console.log("Seeding database...\n");

  await seedAdminUser();
  await seedCategories();
  await seedProducts();
  await seedShippingMethods();
  await seedStoreSettings();

  console.log("\nSeed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
