"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Store,
  User,
  UserPlus,
} from "lucide-react";

import { FOOTER_NAV_LINKS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

import type { ISiteConfig } from "@/types/site-config";

interface IMobileNavProps {
  readonly siteConfig: ISiteConfig;
}

const NAV_LINK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Cart: ShoppingCart,
};

export function MobileNav({ siteConfig }: IMobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: session } = useSession();

  const closeSheet = () => setIsOpen(false);
  const isAdmin = session?.user.role === "ADMIN";

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" />
      </Button>

      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <Link
            href="/"
            onClick={closeSheet}
            className="flex items-center gap-2 px-4 font-semibold"
          >
            <Store className="size-5" />
            <span>{siteConfig.name}</span>
          </Link>
        </SheetHeader>

        <nav className="flex flex-col gap-1 px-4">
          {FOOTER_NAV_LINKS.map((link) => {
            const Icon = NAV_LINK_ICONS[link.label];
            return (
              <Button
                key={link.href}
                variant="ghost"
                className="justify-start"
                nativeButton={false}
                render={<Link href={link.href} onClick={closeSheet} />}
              >
                {Icon && <Icon className="size-4" />}
                {link.label}
              </Button>
            );
          })}

          <Separator className="my-2" />

          {session ? (
            <>
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{session.user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {session.user.email}
                </p>
              </div>
              <Button
                variant="ghost"
                className="justify-start"
                nativeButton={false}
                render={<Link href="/account" onClick={closeSheet} />}
              >
                <User className="size-4" />
                Profile
              </Button>
              <Button
                variant="ghost"
                className="justify-start"
                nativeButton={false}
                render={<Link href="/account/orders" onClick={closeSheet} />}
              >
                <Package className="size-4" />
                Orders
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  className="justify-start"
                  nativeButton={false}
                  render={<Link href="/admin" onClick={closeSheet} />}
                >
                  <LayoutDashboard className="size-4" />
                  Admin
                </Button>
              )}
              <Separator className="my-2" />
              <Button
                variant="ghost"
                className="justify-start"
                onClick={() => {
                  closeSheet();
                  signOut({ callbackUrl: "/" });
                }}
              >
                <LogOut className="size-4" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                className="justify-start"
                nativeButton={false}
                render={<Link href="/login" onClick={closeSheet} />}
              >
                <User className="size-4" />
                Sign in
              </Button>
              <Button
                variant="ghost"
                className="justify-start"
                nativeButton={false}
                render={<Link href="/register" onClick={closeSheet} />}
              >
                <UserPlus className="size-4" />
                Create account
              </Button>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
