"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";

interface IErrorProps {
  readonly error: Error;
  readonly reset: () => void;
}

export default function CheckoutError({ reset }: IErrorProps) {
  return (
    <Container className="py-16 text-center">
      <h2 className="text-2xl font-bold">Checkout Error</h2>
      <p className="mt-2 text-muted-foreground">
        Something went wrong during checkout. Your cart is still saved.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={reset}>Try Again</Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/cart" />}>
          Back to Cart
        </Button>
      </div>
    </Container>
  );
}
