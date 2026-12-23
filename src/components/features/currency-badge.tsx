import { Badge } from "@/components/ui/badge";

export function CurrencyBadge({ currency }: { currency: string }) {
  if (currency !== "USD" && currency !== "EUR") {
    return null;
  }

  return (
    <Badge variant="outline" className="h-5 px-1.5 text-xs">
      {currency}
    </Badge>
  );
}
