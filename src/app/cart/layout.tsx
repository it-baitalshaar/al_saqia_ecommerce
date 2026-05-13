import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
};

export default function CartLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
