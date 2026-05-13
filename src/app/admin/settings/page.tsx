import { getAllStoreSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Store Settings" };

export default async function AdminSettingsPage() {
  const settings = await getAllStoreSettings();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Store Settings</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
