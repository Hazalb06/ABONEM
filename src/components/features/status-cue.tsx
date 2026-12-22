import type { ReactNode } from "react";
import { CircleCheckIcon, CircleXIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "cn";

const tones = {
  success: {
    icon: CircleCheckIcon,
    className: "text-success",
  },
  danger: {
    icon: CircleXIcon,
    className: "text-danger",
  },
  warning: {
    icon: TriangleAlertIcon,
    className: "text-warning",
  },
} as const;

type StatusCueProps = {
  tone: keyof typeof tones;
  children: ReactNode;
  className?: string;
};

export function StatusCue({ tone, children, className }: StatusCueProps) {
  const { icon: Icon, className: toneClass } = tones[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium",
        toneClass,
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}
