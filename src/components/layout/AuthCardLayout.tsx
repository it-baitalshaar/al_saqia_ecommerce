import { Store } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface IAuthCardLayoutProps {
  readonly title: string;
  readonly description: string;
  readonly children: React.ReactNode;
}

export function AuthCardLayout({
  title,
  description,
  children,
}: IAuthCardLayoutProps) {
  return (
    <div className="flex min-h-[calc(100vh-var(--header-height)*2)] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Store className="size-5 text-primary" />
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
