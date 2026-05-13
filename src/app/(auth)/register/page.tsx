import { siteConfig } from "@/lib/site-config";
import { AuthCardLayout } from "@/components/layout/AuthCardLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <AuthCardLayout
      title="Create an account"
      description={`Join ${siteConfig.name} to start shopping`}
    >
      <RegisterForm />
    </AuthCardLayout>
  );
}
