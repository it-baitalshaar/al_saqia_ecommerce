import { Check, User, Truck, CreditCard } from "lucide-react";

import { cn } from "@/lib/utils";

interface ICheckoutStepperProps {
  readonly currentStep: number;
}

const STEPS = [
  { label: "Contact", icon: User },
  { label: "Shipping", icon: Truck },
  { label: "Payment", icon: CreditCard },
] as const;

export function CheckoutStepper({ currentStep }: ICheckoutStepperProps) {
  return (
    <div className="flex items-center justify-center gap-0">
      {STEPS.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isLast = index === STEPS.length - 1;

        return (
          <div key={step.label} className="flex items-center">
            {/* Step circle */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                  isCompleted &&
                    "border-primary bg-primary text-primary-foreground",
                  isActive &&
                    "border-primary bg-primary/10 text-primary animate-pulse",
                  !isCompleted &&
                    !isActive &&
                    "border-muted-foreground/30 text-muted-foreground/50",
                )}
              >
                {isCompleted ? (
                  <Check className="size-4" />
                ) : (
                  <step.icon className="size-4" />
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  isCompleted || isActive
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {!isLast && (
              <div
                className={cn(
                  "mx-2 h-0.5 w-12 sm:w-20 transition-colors duration-300",
                  isCompleted ? "bg-primary" : "bg-muted-foreground/20",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
