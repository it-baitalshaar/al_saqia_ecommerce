"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { profileUpdateSchema, passwordChangeSchema } from "@/validators/account";

import type { TProfileUpdateInput, TPasswordChangeInput } from "@/validators/account";

interface IProfileFormProps {
  readonly user: { name: string; email: string };
}

export function ProfileForm({ user }: IProfileFormProps) {
  const router = useRouter();

  // Profile form
  const profileForm = useForm<TProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  const onProfileSubmit = async (data: TProfileUpdateInput) => {
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "profile", ...data }),
    });

    if (!res.ok) {
      const result = await res.json();
      toast.error(result.error ?? "Failed to update profile");
      return;
    }

    toast.success("Profile updated");
    router.refresh();
  };

  // Password form
  const passwordForm = useForm<TPasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
  });

  const onPasswordSubmit = async (data: TPasswordChangeInput) => {
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "password", ...data }),
    });

    if (!res.ok) {
      const result = await res.json();
      toast.error(result.error ?? "Failed to change password");
      return;
    }

    toast.success("Password changed");
    passwordForm.reset();
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Profile section */}
      <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="grid gap-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            {...profileForm.register("name")}
            aria-invalid={!!profileForm.formState.errors.name}
            aria-describedby={profileForm.formState.errors.name ? "name-error" : undefined}
          />
          {profileForm.formState.errors.name && (
            <p id="name-error" className="text-sm text-destructive">
              {profileForm.formState.errors.name.message}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            {...profileForm.register("email")}
            aria-invalid={!!profileForm.formState.errors.email}
            aria-describedby={profileForm.formState.errors.email ? "email-error" : undefined}
          />
          {profileForm.formState.errors.email && (
            <p id="email-error" className="text-sm text-destructive">
              {profileForm.formState.errors.email.message}
            </p>
          )}
        </div>
        <Button type="submit" disabled={profileForm.formState.isSubmitting} className="w-fit">
          {profileForm.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Save Changes
        </Button>
      </form>

      <Separator />

      {/* Password section */}
      <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="grid gap-4">
        <h2 className="text-lg font-semibold">Change Password</h2>
        <div className="grid gap-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            type="password"
            {...passwordForm.register("currentPassword")}
            aria-invalid={!!passwordForm.formState.errors.currentPassword}
          />
          {passwordForm.formState.errors.currentPassword && (
            <p className="text-sm text-destructive">
              {passwordForm.formState.errors.currentPassword.message}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="newPassword">New Password</Label>
          <Input
            id="newPassword"
            type="password"
            {...passwordForm.register("newPassword")}
            aria-invalid={!!passwordForm.formState.errors.newPassword}
          />
          {passwordForm.formState.errors.newPassword && (
            <p className="text-sm text-destructive">
              {passwordForm.formState.errors.newPassword.message}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            {...passwordForm.register("confirmPassword")}
            aria-invalid={!!passwordForm.formState.errors.confirmPassword}
          />
          {passwordForm.formState.errors.confirmPassword && (
            <p className="text-sm text-destructive">
              {passwordForm.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>
        <Button type="submit" disabled={passwordForm.formState.isSubmitting} className="w-fit">
          {passwordForm.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Change Password
        </Button>
      </form>
    </div>
  );
}
