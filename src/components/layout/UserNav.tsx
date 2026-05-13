"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  LogOut,
  User,
  Package,
  LayoutDashboard,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserNav() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="hidden size-8 animate-pulse rounded-full bg-muted md:block" />
    );
  }

  if (!session) {
    return (
      <Button
        variant="ghost"
        size="icon"
        nativeButton={false}
        render={<Link href="/login" aria-label="Sign in" />}
        className="hidden md:inline-flex"
      >
        <User className="size-5" />
      </Button>
    );
  }

  const isAdmin = session.user.role === "ADMIN";
  const initials = session.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="hidden size-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted md:flex"
        aria-label="User menu"
      >
        <div className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
          {initials}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" sideOffset={8}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{session.user.name}</span>
              <span className="text-xs text-muted-foreground">
                {session.user.email}
              </span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLinkItem render={<Link href="/account" />}>
          <User />
          Profile
        </DropdownMenuLinkItem>
        <DropdownMenuLinkItem render={<Link href="/account/orders" />}>
          <Package />
          Orders
        </DropdownMenuLinkItem>
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLinkItem render={<Link href="/admin" />}>
              <LayoutDashboard />
              Admin
            </DropdownMenuLinkItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
