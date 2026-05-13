import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/10">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,oklch(0.37_0.15_270/0.06),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,oklch(0.80_0.14_75/0.06),transparent_40%)]" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8 lg:py-36">
        <div className="animate-fade-in flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
          <Sparkles className="size-3.5" />
          New arrivals just landed
        </div>

        <h1 className="animate-slide-up max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
          Discover{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Premium
          </span>{" "}
          Products
        </h1>

        <p className="animate-slide-up stagger-2 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          {siteConfig.description}. Browse our curated collection of quality
          items with free delivery across the UAE.
        </p>

        <div className="animate-slide-up stagger-3 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/products" />}
            className="px-8"
          >
            Shop Now
            <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="/products?category=electronics" />}
          >
            Browse Electronics
          </Button>
        </div>
      </div>
    </section>
  );
}
