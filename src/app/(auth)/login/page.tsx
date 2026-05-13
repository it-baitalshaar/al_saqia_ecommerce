import { siteConfig } from "@/lib/site-config";
import { AuthCardLayout } from "@/components/layout/AuthCardLayout";
import { LoginForm } from "@/components/auth/LoginForm";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <AuthCardLayout
      title="Welcome back"
      description={`Sign in to your ${siteConfig.name} account`}
    >
      <LoginForm />
    </AuthCardLayout>
  );
}
