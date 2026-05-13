"use client";

import { Button } from "@/components/ui/button";

interface IErrorProps {
  readonly error: Error;
  readonly reset: () => void;
}

export default function AccountError({ reset }: IErrorProps) {
  return (
    <div className="py-16 text-center">
      <h2 className="text-2xl font-bold">Something went wrong</h2>
      <p className="mt-2 text-muted-foreground">
        Failed to load your account data. Please try again.
      </p>
      <Button onClick={reset} className="mt-6">
        Try Again
      </Button>
    </div>
  );
}
