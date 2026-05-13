import { MapPin, Star, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface IAddressCardProps {
  readonly address: {
    id: string;
    fullName: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  };
  readonly onEdit: (id: string) => void;
  readonly onDelete: (id: string) => void;
  readonly onSetDefault: (id: string) => void;
}

export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: IAddressCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between">
        <div className="flex gap-3">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium">{address.fullName}</span>
              {address.isDefault && (
                <Badge variant="secondary" className="text-xs">
                  Default
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              {address.line1}
              {address.line2 && `, ${address.line2}`}
            </p>
            <p className="text-muted-foreground">
              {address.city}, {address.state} {address.postalCode}
            </p>
            <p className="text-muted-foreground">{address.country}</p>
          </div>
        </div>
        <div className="flex gap-1">
          {!address.isDefault && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onSetDefault(address.id)}
              aria-label="Set as default"
            >
              <Star className="size-3" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onEdit(address.id)}
            aria-label="Edit address"
          >
            <Pencil className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(address.id)}
            aria-label="Delete address"
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
