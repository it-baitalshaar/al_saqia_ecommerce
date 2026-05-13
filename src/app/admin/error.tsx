"use client";

import { Button } from "@/components/ui/button";

interface IErrorProps {
  readonly error: Error;
  readonly reset: () => void;
}

export default function AdminError({ reset }: IErrorProps) {
  return (
    <div className="py-16 text-center">
      <h2 className="text-2xl font-bold">Admin Error</h2>
      <p className="mt-2 text-muted-foreground">
        Something went wrong loading the admin panel.
      </p>
      <Button onClick={reset} className="mt-6">
        Try Again
      </Button>
    </div>
  );
}
