"use client";

import { SessionProvider } from "next-auth/react";

interface IAuthProviderProps {
  readonly children: React.ReactNode;
}

export function AuthProvider({ children }: IAuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
