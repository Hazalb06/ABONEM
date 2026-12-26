import { Badge } from "@/components/ui/badge";

export function CurrencyBadge({ currency }: { currency: string }) {
  return (
    <Badge variant="outline" className="h-5 px-1.5 text-xs">
      {currency}
    </Badge>
  );
}
