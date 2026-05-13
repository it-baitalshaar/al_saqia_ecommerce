import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/Container";

function isLocalDatabaseUrl() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url);
    return ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"].includes(
      parsed.hostname,
    );
  } catch {
    return false;
  }
}

async function loadCategories() {
  try {
    return await prisma.category.findMany({
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    const maybePrismaError = error as { code?: string };

    if (
      ["ECONNREFUSED", "P1001", "P1008", "P1010"].includes(
        maybePrismaError.code ?? "",
      ) &&
      (process.env.NODE_ENV !== "production" || isLocalDatabaseUrl())
    ) {
      return [];
    }

    throw error;
  }
}

export async function CategoryNav() {
  const categories = await loadCategories();

  return (
    <div className="border-b bg-muted/30">
      <Container>
        <nav className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          <Link
            href="/products"
            className={cn(
              "shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              "hover:bg-primary/10 hover:text-primary",
            )}
          >
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-sm transition-colors",
                "text-muted-foreground hover:bg-primary/10 hover:text-primary",
              )}
            >
              {cat.name}
            </Link>
          ))}
        </nav>
      </Container>
    </div>
  );
}
