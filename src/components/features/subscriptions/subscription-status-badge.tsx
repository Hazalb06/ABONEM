import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/subscription";

type Status = keyof typeof STATUS_LABELS;

export function SubscriptionStatusBadge({ status }: { status: Status }) {
  if (status === "TRIAL") {
    return <Badge variant="warning">Deneme</Badge>;
  }

  if (status === "PAUSED") {
    return <Badge variant="outline">{STATUS_LABELS.PAUSED}</Badge>;
  }

  if (status === "CANCELLED") {
    return <Badge variant="destructive">{STATUS_LABELS.CANCELLED}</Badge>;
  }

  return <Badge variant="success">{STATUS_LABELS.ACTIVE}</Badge>;
}
