"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface ISettingsFormProps {
  readonly settings: Record<string, string>;
}

export function SettingsForm({ settings }: ISettingsFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taxEnabled, setTaxEnabled] = useState(settings.taxEnabled === "true");
  const [taxRate, setTaxRate] = useState(settings.taxRate ?? "0");
  const [orderPrefix, setOrderPrefix] = useState(settings.orderPrefix ?? "ORD");
  const [minOrderAmount, setMinOrderAmount] = useState(
    settings.minOrderAmount ?? "0",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taxEnabled: String(taxEnabled),
          taxRate,
          orderPrefix,
          minOrderAmount,
        }),
      });

      if (res.ok) {
        toast.success("Settings saved");
        router.refresh();
      } else {
        toast.error("Failed to save settings");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 max-w-lg">
      {/* Tax */}
      <div className="grid gap-4">
        <h2 className="text-lg font-semibold">Tax</h2>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="taxEnabled"
            checked={taxEnabled}
            onChange={(e) => setTaxEnabled(e.target.checked)}
            className="size-4"
          />
          <Label htmlFor="taxEnabled">Enable tax at checkout</Label>
        </div>
        {taxEnabled && (
          <div className="grid gap-2">
            <Label htmlFor="taxRate">Tax rate (%)</Label>
            <Input
              id="taxRate"
              type="number"
              step="0.01"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              placeholder="8.25"
            />
          </div>
        )}
      </div>

      <Separator />

      {/* Orders */}
      <div className="grid gap-4">
        <h2 className="text-lg font-semibold">Orders</h2>
        <div className="grid gap-2">
          <Label htmlFor="orderPrefix">Order number prefix</Label>
          <Input
            id="orderPrefix"
            value={orderPrefix}
            onChange={(e) => setOrderPrefix(e.target.value)}
            placeholder="ORD"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="minOrderAmount">Minimum order amount (cents)</Label>
          <Input
            id="minOrderAmount"
            type="number"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="0"
          />
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-fit">
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Save Settings
      </Button>
    </form>
  );
}
