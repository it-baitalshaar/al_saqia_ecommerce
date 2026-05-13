"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/hooks/use-cart";
import { getGuestCart } from "@/lib/cart-storage";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShippingMethodSelector } from "@/components/checkout/ShippingMethodSelector";
import { AddressForm } from "@/components/checkout/AddressForm";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";

import type { IShippingMethod } from "@/types/shipping";
import type { TAddressInput } from "@/validators/checkout";

export default function CheckoutPage() {
  const router = useRouter();
  const { status } = useSession();
  const { items, subtotal, isLoading: cartLoading } = useCart();
  const isGuest = status === "unauthenticated";

  const [shippingMethods, setShippingMethods] = useState<IShippingMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<IShippingMethod | null>(null);
  const [address, setAddress] = useState<TAddressInput | null>(null);
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingMethods, setIsLoadingMethods] = useState(true);

  // Fetch shipping methods
  useEffect(() => {
    async function fetchMethods() {
      try {
        const res = await fetch("/api/shipping");
        if (res.ok) {
          const data = await res.json();
          setShippingMethods(data.shippingMethods);
        }
      } finally {
        setIsLoadingMethods(false);
      }
    }
    fetchMethods();
  }, []);

  // Calculate costs
  const shippingCost = useMemo(() => {
    if (!selectedMethod) return null;
    if (selectedMethod.type === "PICKUP") return 0;
    if (
      selectedMethod.freeAbove !== null &&
      subtotal >= selectedMethod.freeAbove
    ) {
      return 0;
    }
    return selectedMethod.price;
  }, [selectedMethod, subtotal]);

  const total = subtotal + (shippingCost ?? 0);

  const isDelivery = selectedMethod?.type === "DELIVERY";
  const guestValid = !isGuest || (guestEmail.includes("@") && guestEmail.length > 3);
  const canSubmit =
    selectedMethod !== null &&
    items.length > 0 &&
    !isSubmitting &&
    (!isDelivery || address !== null) &&
    guestValid;

  const handlePlaceOrder = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        shippingMethodId: selectedMethod.id,
      };

      if (isDelivery && address) {
        body.address = address;
      }

      // Guest checkout: send email, phone, and cart items from localStorage
      if (isGuest) {
        body.guestEmail = guestEmail;
        body.guestPhone = guestPhone || undefined;
        const guestItems = getGuestCart();
        body.cartItems = guestItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        }));
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Checkout failed");
        return;
      }

      const data = await res.json();
      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <Container className="flex items-center justify-center py-24">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-8">
        <h1 className="mb-4 text-3xl font-bold tracking-tight">Checkout</h1>
        <p className="text-muted-foreground">
          Your cart is empty. Add some items before checking out.
        </p>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <h1 className="mb-4 text-3xl font-bold tracking-tight">Checkout</h1>

      {/* Progress stepper */}
      <div className="mb-8">
        <CheckoutStepper
          currentStep={
            selectedMethod === null
              ? isGuest && !guestEmail ? 0 : 1
              : (!isDelivery || address) ? 2 : 1
          }
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: Contact + Shipping + Address */}
        <div className="flex flex-col gap-6">
          {/* Guest contact info */}
          {isGuest && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="guestEmail">Email *</Label>
                  <Input
                    id="guestEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="guestPhone">Phone (optional)</Label>
                  <Input
                    id="guestPhone"
                    type="tel"
                    placeholder="+971-50-123-4567"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <h2 className="mb-4 text-lg font-semibold">Shipping Method</h2>
            {isLoadingMethods ? (
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            ) : shippingMethods.length === 0 ? (
              <p role="alert" className="text-sm text-destructive">
                No shipping methods available. Please contact support.
              </p>
            ) : (
              <ShippingMethodSelector
                methods={shippingMethods}
                selectedId={selectedMethod?.id ?? null}
                subtotal={subtotal}
                onSelect={setSelectedMethod}
              />
            )}
          </div>

          {isDelivery && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">
                Delivery Address
              </h2>
              <AddressForm onAddressChange={setAddress} />
            </div>
          )}
        </div>

        {/* Right: Summary + Place Order */}
        <div className="flex flex-col gap-4">
          <OrderSummary
            items={items}
            subtotal={subtotal}
            shippingCost={shippingCost}
            tax={0}
            total={total}
          />

          <Button
            size="lg"
            className="w-full"
            disabled={!canSubmit}
            onClick={handlePlaceOrder}
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Place Order
          </Button>
        </div>
      </div>
    </Container>
  );
}
