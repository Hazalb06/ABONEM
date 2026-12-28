"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarIcon,
  ChartPieIcon,
  HouseIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PlusIcon,
  RepeatIcon,
  UserIcon,
} from "lucide-react";
import { useState } from "react";
import { NEW_SUBSCRIPTION_EVENT } from "@/lib/new-subscription-event";
import { cn } from "cn";

import { BrandMark } from "@/components/features/brand-mark";
import { NotificationBell } from "@/components/features/notifications/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import type { NotificationItem } from "@/server/queries/notifications";
import { LanguageSelect } from "@/components/features/language-select";
import { useT } from "@/components/i18n-provider";

const navItems = [
  { href: "/panel", label: "Ana sayfa", icon: HouseIcon },
  { href: "/abonelikler", label: "Abonelikler", icon: RepeatIcon },
  { href: "/takvim", label: "Takvim", icon: CalendarIcon },
  { href: "/analiz", label: "Analiz", icon: ChartPieIcon },
  { href: "/profil", label: "Profil", icon: UserIcon },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/abonelikler") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({
  children,
  unreadCount,
  notifications,
}: {
  children: ReactNode;
  unreadCount: number;
  notifications: NotificationItem[];
}) {
  const t = useT();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const adding = pathname === "/abonelikler/ekle";

  function startFresh() {
    if (adding) {
      window.dispatchEvent(new Event(NEW_SUBSCRIPTION_EVENT));
    }
  }

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <aside
        className={cn(
          "border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 hidden h-svh shrink-0 flex-col border-r lg:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center px-3",
            collapsed && "justify-center",
          )}
        >
          <Link
            href="/panel"
            className="focus-visible:ring-ring rounded-md text-lg font-semibold focus-visible:ring-3 focus-visible:outline-none"
          >
            <BrandMark compact={collapsed} />
          </Link>
        </div>
        <nav
          aria-label={t("Ana menü")}
          className="flex flex-1 flex-col gap-1 px-2"
        >
          <Link
            href="/abonelikler/ekle"
            onClick={startFresh}
            aria-current={adding ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: "default" }),
              "mb-2",
              collapsed ? "size-11 px-0" : "w-full",
            )}
          >
            <PlusIcon aria-hidden="true" />
            {collapsed ? (
              <span className="sr-only">{t("Abonelik ekle")}</span>
            ) : (
              t("Ekle")
            )}
          </Link>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                title={collapsed ? t(item.label) : undefined}
                className={cn(
                  "focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium focus-visible:ring-3 focus-visible:outline-none",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {collapsed ? (
                  <span className="sr-only">{t(item.label)}</span>
                ) : (
                  <span className="truncate">{t(item.label)}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-2">
          <button
            type="button"
            className="hover:bg-sidebar-accent focus-visible:ring-ring flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-3 text-sm focus-visible:ring-3 focus-visible:outline-none"
            aria-expanded={!collapsed}
            aria-label={collapsed ? t("Menüyü genişlet") : t("Menüyü daralt")}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpenIcon className="size-5" aria-hidden="true" />
            ) : (
              <PanelLeftCloseIcon className="size-5" aria-hidden="true" />
            )}
            {collapsed ? null : <span>{t("Daralt")}</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border bg-background/95 sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center justify-between border-b px-4 pt-[env(safe-area-inset-top)] backdrop-blur">
          <p className="text-lg font-semibold lg:sr-only">
            <BrandMark />
          </p>
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell unreadCount={unreadCount} items={notifications} />
            <LanguageSelect className="max-sm:w-11 max-sm:overflow-hidden max-sm:px-3" />
            <ThemeToggle />
          </div>
        </header>
        <main
          id="icerik"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-28 lg:pb-8"
        >
          {children}
        </main>
      </div>

      <nav
        aria-label={t("Ana menü")}
        className="border-border bg-background fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-6 items-end px-1 pt-1">
          {navItems.slice(0, 2).map((item) => (
            <MobileNavLink
              key={item.href}
              href={item.href}
              label={t(item.label)}
              icon={item.icon}
              active={isActive(pathname, item.href)}
            />
          ))}
          <div className="flex justify-center">
            <Link
              href="/abonelikler/ekle"
              onClick={startFresh}
              aria-label={t("Abonelik ekle")}
              aria-current={adding ? "page" : undefined}
              className={cn(
                buttonVariants({ size: "icon" }),
                "bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/80 -mt-5 size-14 rounded-full shadow-md",
              )}
            >
              <PlusIcon className="size-6" aria-hidden="true" />
            </Link>
          </div>
          {navItems.slice(2).map((item) => (
            <MobileNavLink
              key={item.href}
              href={item.href}
              label={t(item.label)}
              icon={item.icon}
              active={isActive(pathname, item.href)}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileNavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof HouseIcon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "focus-visible:ring-ring flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-xs focus-visible:ring-3 focus-visible:outline-none",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
      <span className="max-w-full truncate text-[0.6875rem]">{label}</span>
    </Link>
  );
}
