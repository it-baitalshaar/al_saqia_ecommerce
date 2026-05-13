import Link from "next/link";
import { Store } from "lucide-react";

import { siteConfig } from "@/lib/site-config";
import { Container } from "@/components/layout/Container";
import { SearchBar } from "@/components/layout/SearchBar";
import { CategoryNav } from "@/components/layout/CategoryNav";
import { CartSheet } from "@/components/cart/CartSheet";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { MobileNav } from "@/components/layout/MobileNav";
import { UserNav } from "@/components/layout/UserNav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      {/* Tier 1: Logo + Search + Actions */}
      <div className="border-b">
        <Container className="flex h-14 items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2 font-bold text-lg">
            <Store className="size-6 text-primary" />
            <span className="hidden sm:inline">{siteConfig.name}</span>
          </Link>

          {/* Search Bar — desktop */}
          <SearchBar className="hidden flex-1 md:block" />

          {/* Actions */}
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <CartSheet />
            <UserNav />
            <MobileNav siteConfig={siteConfig} />
          </div>
        </Container>
      </div>

      {/* Tier 2: Category Navigation — desktop only */}
      <div className="hidden md:block">
        <CategoryNav />
      </div>
    </header>
  );
}
