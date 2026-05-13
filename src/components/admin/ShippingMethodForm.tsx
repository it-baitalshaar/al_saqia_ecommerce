"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createShippingMethodSchema } from "@/validators/shipping";

interface IShippingMethodFormProps {
  readonly methodId?: string;
  readonly defaultValues?: Record<string, unknown>;
  readonly onClose?: () => void;
}

export function ShippingMethodForm({
  methodId,
  defaultValues,
  onClose,
}: IShippingMethodFormProps) {
  const router = useRouter();
  const isEdit = !!methodId;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createShippingMethodSchema),
    defaultValues: { type: "DELIVERY", price: 0, isActive: true, ...defaultValues },
  });

  const watchType = watch("type");

  const onSubmit = async (data: Record<string, unknown>) => {
    const url = isEdit
      ? `/api/admin/shipping/${methodId}`
      : "/api/admin/shipping";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success(isEdit ? "Shipping method updated" : "Shipping method created");
      router.refresh();
      onClose?.();
    } else {
      const result = await res.json();
      toast.error(result.error ?? "Failed to save");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="sm-name">Name</Label>
        <Input id="sm-name" {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{String(errors.name.message)}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="sm-description">Description</Label>
        <Input id="sm-description" {...register("description")} />
      </div>
      <div className="grid gap-2">
        <Label>Type</Label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" value="DELIVERY" {...register("type")} />
            Delivery
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" value="PICKUP" {...register("type")} />
            Pickup
          </label>
        </div>
      </div>
      {watchType === "DELIVERY" && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="sm-price">Price (cents)</Label>
              <Input id="sm-price" type="number" {...register("price", { valueAsNumber: true })} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sm-freeAbove">Free above (cents)</Label>
              <Input id="sm-freeAbove" type="number" {...register("freeAbove", { valueAsNumber: true })} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sm-days">Estimated days</Label>
            <Input id="sm-days" placeholder="5-7 days" {...register("estimatedDays")} />
          </div>
        </>
      )}
      {watchType === "PICKUP" && (
        <>
          <div className="grid gap-2">
            <Label htmlFor="sm-address">Pickup address</Label>
            <Input id="sm-address" {...register("pickupAddress")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sm-instructions">Pickup instructions</Label>
            <Input id="sm-instructions" {...register("pickupInstructions")} />
          </div>
        </>
      )}
      <div className="flex items-center gap-2">
        <input type="checkbox" id="sm-active" {...register("isActive")} className="size-4" />
        <Label htmlFor="sm-active">Active</Label>
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-fit">
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isEdit ? "Update" : "Create"}
      </Button>
    </form>
  );
}
