import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Verilirse başlığın üstünde sabit adrese giden geri bağlantısı görünür. */
  backHref?: string;
  backLabel?: string;
};

export function PageHeader({
  title,
  description,
  action,
  backHref,
  backLabel,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      {backHref && backLabel ? (
        <Link
          href={backHref}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring -ml-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg px-2 text-sm font-medium focus-visible:ring-3 focus-visible:outline-none print:hidden"
        >
          <ArrowLeftIcon className="size-4 shrink-0" aria-hidden="true" />
          {backLabel}
        </Link>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance wrap-anywhere">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-1 text-sm text-pretty">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}
