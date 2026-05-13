import Link from "next/link";
import { Store } from "lucide-react";

import { siteConfig } from "@/lib/site-config";
import { FOOTER_NAV_LINKS } from "@/lib/constants";
import { Container } from "@/components/layout/Container";

/**
 * Build a list of social entries that have non-empty URLs.
 * Avoids rendering empty links when config values are blank.
 */
function getActiveSocials() {
  const { socials } = siteConfig;
  const entries: ReadonlyArray<{ label: string; url: string }> = [
    { label: "Twitter", url: socials.twitter },
    { label: "Instagram", url: socials.instagram },
    { label: "Facebook", url: socials.facebook },
    { label: "TikTok", url: socials.tiktok },
  ];

  return entries.filter((entry) => entry.url.length > 0);
}

const SHOP_LINKS = [
  { href: "/products", label: "All Products" },
  { href: "/products?category=clothing", label: "Clothing" },
  { href: "/products?category=electronics", label: "Electronics" },
  { href: "/products?category=accessories", label: "Accessories" },
] as const;

const SERVICE_LINKS = [
  { href: "/track", label: "Track Order" },
  { href: "/account", label: "My Account" },
  { href: "/cart", label: "Shopping Cart" },
] as const;

export function Footer() {
  const activeSocials = getActiveSocials();
  const currentYear = new Date().getFullYear();
  const hasEmail = siteConfig.contact.email.length > 0;
  const hasPhone = siteConfig.contact.phone.length > 0;

  return (
    <footer className="border-t bg-gradient-to-b from-background to-muted/50">
      <Container className="py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Store info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <Store className="size-5 text-primary" />
              {siteConfig.name}
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {siteConfig.description}. Premium quality products with fast
              delivery across the UAE.
            </p>
            {activeSocials.length > 0 && (
              <div className="flex gap-3">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Shop</h3>
            <nav className="flex flex-col gap-2">
              {SHOP_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Customer Service</h3>
            <nav className="flex flex-col gap-2">
              {SERVICE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Contact Us</h3>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              {hasEmail && (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="transition-colors hover:text-foreground"
                >
                  {siteConfig.contact.email}
                </a>
              )}
              {hasPhone && (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="transition-colors hover:text-foreground"
                >
                  {siteConfig.contact.phone}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center gap-4 border-t pt-6 sm:flex-row sm:justify-between">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <Link
            href="/track"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Track Your Order
          </Link>
        </div>
      </Container>
    </footer>
  );
}
