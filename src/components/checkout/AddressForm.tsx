"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addressSchema } from "@/validators/checkout";

import type { TAddressInput } from "@/validators/checkout";

interface IAddressFormProps {
  readonly onAddressChange: (address: TAddressInput | null) => void;
  readonly defaultValues?: Record<string, unknown>;
}

export function AddressForm({ onAddressChange, defaultValues }: IAddressFormProps) {
  const {
    register,
    watch,
    formState: { errors },
  } = useForm<TAddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: defaultValues as Partial<TAddressInput>,
    mode: "onChange",
  });

  // Watch all fields and validate on change
  const watchedValues = watch();

  useEffect(() => {
    const result = addressSchema.safeParse(watchedValues);
    onAddressChange(result.success ? result.data : null);
  }, [watchedValues, onAddressChange]);

  return (
    <div className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          placeholder="John Doe"
          {...register("fullName")}
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
        />
        {errors.fullName && (
          <p id="fullName-error" className="text-xs text-destructive">
            {errors.fullName.message}
          </p>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="line1">Address Line 1</Label>
        <Input
          id="line1"
          placeholder="123 Main St"
          {...register("line1")}
          aria-invalid={!!errors.line1}
          aria-describedby={errors.line1 ? "line1-error" : undefined}
        />
        {errors.line1 && (
          <p id="line1-error" className="text-xs text-destructive">
            {errors.line1.message}
          </p>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="line2">Address Line 2 (optional)</Label>
        <Input id="line2" placeholder="Apt, suite, unit" {...register("line2")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            placeholder="Springfield"
            {...register("city")}
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? "city-error" : undefined}
          />
          {errors.city && (
            <p id="city-error" className="text-xs text-destructive">
              {errors.city.message}
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="state">State / Emirate</Label>
          <Input
            id="state"
            placeholder="Dubai"
            {...register("state")}
            aria-invalid={!!errors.state}
            aria-describedby={errors.state ? "state-error" : undefined}
          />
          {errors.state && (
            <p id="state-error" className="text-xs text-destructive">
              {errors.state.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="postalCode">Postal Code (optional)</Label>
          <Input
            id="postalCode"
            placeholder=""
            {...register("postalCode")}
            aria-invalid={!!errors.postalCode}
            aria-describedby={errors.postalCode ? "postalCode-error" : undefined}
          />
          {errors.postalCode && (
            <p id="postalCode-error" className="text-xs text-destructive">
              {errors.postalCode.message}
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            placeholder="AE"
            {...register("country")}
            aria-invalid={!!errors.country}
            aria-describedby={errors.country ? "country-error" : undefined}
          />
          {errors.country && (
            <p id="country-error" className="text-xs text-destructive">
              {errors.country.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
