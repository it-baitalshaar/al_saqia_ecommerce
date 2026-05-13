import Link from "next/link";
import { User, Package, MapPin } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account",
};

const ACCOUNT_NAV = [
  { href: "/account", label: "Profile", icon: User },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
] as const;

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Container className="py-8">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Sidebar — desktop: vertical, mobile: horizontal tabs */}
        <nav className="flex gap-1 overflow-x-auto md:w-48 md:shrink-0 md:flex-col">
          {ACCOUNT_NAV.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              className="justify-start"
              nativeButton={false}
              render={<Link href={item.href} />}
            >
              <item.icon className="size-4" />
              {item.label}
            </Button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </Container>
  );
}
