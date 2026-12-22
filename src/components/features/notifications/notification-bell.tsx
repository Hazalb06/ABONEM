"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BellIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRelative } from "@/lib/format";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/server/actions/notifications";
import type { NotificationItem } from "@/server/queries/notifications";

type NotificationBellProps = {
  unreadCount: number;
  items: NotificationItem[];
};

export function NotificationBell({
  unreadCount,
  items,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const label =
    unreadCount > 0
      ? `Bildirimler, ${unreadCount} okunmamış`
      : "Bildirimler";

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className="relative"
          >
            <BellIcon className="size-5" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute top-1 right-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs font-semibold text-danger-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-80 min-w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Bildirimler</DropdownMenuLabel>
          {items.length === 0 ? (
            <p className="px-2.5 py-3 text-sm text-muted-foreground">
              Henüz bildirimin yok.
            </p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className="flex-col items-start gap-1"
                onClick={() => {
                  if (!item.readAt) {
                    startTransition(() => {
                      void markNotificationRead(item.id);
                    });
                  }
                }}
              >
                {item.subscriptionId ? (
                  <Link
                    href={`/abonelikler/${item.subscriptionId}`}
                    className="w-full"
                  >
                    <NotificationText item={item} />
                  </Link>
                ) : (
                  <NotificationText item={item} />
                )}
              </DropdownMenuItem>
            ))
          )}
          {unreadCount > 0 ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={pending}
                onClick={() => {
                  startTransition(() => {
                    void markAllNotificationsRead();
                  });
                }}
              >
                Tümünü okundu işaretle
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationText({ item }: { item: NotificationItem }) {
  return (
    <>
      <span className={item.readAt ? "font-normal" : "font-semibold"}>
        {item.title}
      </span>
      {item.body ? (
        <span className="text-xs text-muted-foreground">{item.body}</span>
      ) : null}
      <span className="text-xs text-muted-foreground">
        {formatRelative(item.createdAt)}
        {item.readAt ? "" : " · Okunmadı"}
      </span>
    </>
  );
}
