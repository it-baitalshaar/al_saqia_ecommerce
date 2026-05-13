import { Truck, ShieldCheck, RotateCcw } from "lucide-react";

const BADGES = [
  {
    icon: Truck,
    title: "Free Delivery",
    description: "On orders over AED 50",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "100% protected checkout",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "30-day return policy",
  },
] as const;

export function TrustBadges() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {BADGES.map((badge) => (
        <div
          key={badge.title}
          className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <badge.icon className="size-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold">{badge.title}</p>
            <p className="text-sm text-muted-foreground">
              {badge.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
